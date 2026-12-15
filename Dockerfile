# syntax=docker/dockerfile:1
#
# Image chạy site VTN ở mọi môi trường (issue #126, ADR-0008): local, staging (Oracle ARM),
# production (VPS owner). Build được cho linux/amd64 và linux/arm64.
#
#   docker build -t vtn-web:local .
#   docker compose up --build        # app + Postgres + Caddy, xem compose.yaml
#
# Không truyền secret qua --build-arg: mọi biến môi trường của app được đọc lúc chạy (file .env).

# Cùng major với .nvmrc. Đổi phiên bản Node thì sửa cả hai chỗ.
ARG NODE_VERSION=24

# ---- base: Node + pnpm (đúng phiên bản trong trường packageManager) ----
FROM node:${NODE_VERSION}-alpine AS base
ENV PNPM_HOME=/pnpm \
    PATH=/pnpm:$PATH \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /app

# ---- deps: cài dependency. Chỉ chạy lại khi package.json / pnpm-lock.yaml đổi ----
FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile

# ---- builder: next build ở chế độ standalone ----
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Tách bản build thành hai phần để stage runner copy với chủ sở hữu khác nhau:
#   /out/app  = server.js + node_modules đã trace + public → của root, app không sửa được
#   /out/next = .next (code server + static + cache)      → của user node, vì Next ghi
#               cache ảnh và trang ISR vào đây lúc chạy
RUN pnpm build \
 && mkdir -p /out \
 && cp -a .next/standalone /out/app \
 && mv /out/app/.next /out/next \
 && cp -a .next/static /out/next/static \
 && cp -a public /out/app/public

# ---- runner: image cuối, chỉ có Node + bản build ----
FROM node:${NODE_VERSION}-alpine AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    # Docker đặt HOSTNAME = id container; server.js của Next lắng nghe trên HOSTNAME,
    # nên phải ép về 0.0.0.0 để Caddy và healthcheck (127.0.0.1) gọi được.
    HOSTNAME=0.0.0.0
WORKDIR /app

COPY --from=builder /out/app ./
COPY --from=builder --chown=node:node /out/next ./.next

# User `node` (uid 1000) có sẵn trong image node:alpine — không chạy bằng root.
USER node
EXPOSE 3000

# wget có sẵn trong busybox của alpine, nhẹ hơn khởi động thêm một tiến trình node.
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --start-interval=2s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/api/health" || exit 1

CMD ["node", "server.js"]
