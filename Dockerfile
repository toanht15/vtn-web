# syntax=docker/dockerfile:1
#
# Image chạy site VTN ở mọi môi trường (issue #126, ADR-0008): local, staging (Oracle ARM),
# production (VPS owner). Build được cho linux/amd64 và linux/arm64.
#
#   docker build -t vtn-web:local .
#   docker compose up --build        # app + Postgres + Caddy, xem compose.yaml
#
# Không truyền secret qua --build-arg: biến môi trường của app được đọc lúc chạy (file .env).
# Chỉ biến NEXT_PUBLIC_* công khai mới là build-arg (xem stage builder).

# Cùng major với .nvmrc. Đổi phiên bản Node thì sửa cả hai chỗ.
ARG NODE_VERSION=24

# Hai stage deps và builder chạy trên kiến trúc của máy build ($BUILDPLATFORM), kể cả khi
# build image arm64 trên runner x86: Node chạy giả lập qua QEMU vừa rất chậm vừa có thể
# crash (SIGILL). Code Next build ra là JS, không phụ thuộc kiến trúc. Thứ duy nhất phụ
# thuộc kiến trúc là binary của sharp (tối ưu ảnh), nên cài thêm binary cho $TARGETARCH.
# Stage runner chỉ COPY, không RUN gì, nên build không cần QEMU.

# ---- base: Node + pnpm (đúng phiên bản trong trường packageManager) ----
FROM --platform=$BUILDPLATFORM node:${NODE_VERSION}-alpine AS base
ENV PNPM_HOME=/pnpm \
    PATH=/pnpm:$PATH \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /app

# ---- deps: cài dependency. Chỉ chạy lại khi package.json / pnpm-lock.yaml đổi ----
FROM base AS deps
ARG TARGETARCH
COPY package.json pnpm-lock.yaml ./
# Cài optional dependency (binary native) cho cả máy build lẫn kiến trúc đích, bằng
# pnpm.supportedArchitectures. Chỉ sửa package.json bên trong image; stage builder
# chép lại bản gốc từ repo.
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    case "$TARGETARCH" in amd64) cpu=x64 ;; arm64) cpu=arm64 ;; *) echo "TARGETARCH không hỗ trợ: $TARGETARCH" >&2; exit 1 ;; esac \
 && node -e 'const fs=require("fs");const p=JSON.parse(fs.readFileSync("package.json"));p.pnpm={...p.pnpm,supportedArchitectures:{os:["current","linux"],cpu:["current",process.argv[1]],libc:["current","musl"]}};fs.writeFileSync("package.json",JSON.stringify(p,null,2))' "$cpu" \
 && pnpm install --frozen-lockfile

# ---- builder: next build ở chế độ standalone ----
FROM base AS builder
ARG TARGETARCH
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Tách bản build thành hai phần để stage runner copy với chủ sở hữu khác nhau:
#   /out/app  = server.js + node_modules đã trace + public → của root, app không sửa được
#   /out/next = .next (code server + static + cache)      → của user node, vì Next ghi
#               cache ảnh và trang ISR vào đây lúc chạy
# Bản trace có binary sharp của mọi kiến trúc đã cài: chỉ giữ bản linuxmusl của $TARGETARCH.
#
# Biến NEXT_PUBLIC_* được Next nhúng vào bundle lúc build, đọc lúc chạy là quá muộn, nên
# nhận qua --build-arg (Sentry, #132). Không bắt buộc: để trống thì không bật Sentry ở
# trình duyệt. DSN Sentry là thông tin công khai; KHÔNG dùng cách này cho secret.
ARG NEXT_PUBLIC_SENTRY_DSN=""
ARG NEXT_PUBLIC_SENTRY_RELEASE=""
ENV NEXT_PUBLIC_SENTRY_DSN=$NEXT_PUBLIC_SENTRY_DSN \
    NEXT_PUBLIC_SENTRY_RELEASE=$NEXT_PUBLIC_SENTRY_RELEASE
RUN case "$TARGETARCH" in amd64) cpu=x64 ;; *) cpu="$TARGETARCH" ;; esac \
 && pnpm build \
 && mkdir -p /out \
 && cp -a .next/standalone /out/app \
 && mv /out/app/.next /out/next \
 && cp -a .next/static /out/next/static \
 && cp -a public /out/app/public \
 && mkdir -p /out/media \
 && find /out/app/node_modules/.pnpm -maxdepth 1 -name '@img+sharp-*' ! -name "@img+sharp-*linuxmusl-$cpu@*" -exec rm -rf {} + \
 && ls -d /out/app/node_modules/.pnpm/@img+sharp-linuxmusl-$cpu@* /out/app/node_modules/.pnpm/@img+sharp-libvips-linuxmusl-$cpu@*

# Migration DB chạy được trong image (#134): bản build standalone không có tsx. Gói
# lib/db/scripts/migrate.ts thành MỘT file JS (kèm drizzle-orm + postgres, đều là JS thuần nên không
# phụ thuộc kiến trúc), đặt cạnh thư mục migration SQL: migrate.ts tìm migration theo đường dẫn
# tương đối ./migrations. Chạy: `docker compose run --rm migrate` (service migrate trong compose.yaml).
# Seed (#128) gói cùng cách, kèm nội dung lib/data: để staging mới dựng (và smoke của docker.yml) có
# dữ liệu, vì site đọc Khoá học từ DB. Chạy: `docker compose run --rm migrate node db/seed.mjs` — tự
# từ chối khi APP_ENV=production.
# Worker nền (#157) gói cùng cách: xử lý bảng outbox (chép Lead sang Google Sheet). Chạy: service
# `worker` trong compose.yaml (`node db/worker.mjs`).
# Lệnh tạo Quản trị viên đầu tiên (#155) gói cùng cách (kèm better-auth, JS thuần):
# `docker compose run --rm -it migrate node db/create-admin.mjs --email … --name "…"` — docs/admin.md.
RUN mkdir -p /out/app/db \
 && for script in migrate seed worker; do \
      node_modules/.bin/esbuild "lib/db/scripts/$script.ts" --bundle --platform=node --target=node24 --format=esm \
        --banner:js="import{createRequire}from'node:module';const require=createRequire(import.meta.url);" \
        --log-level=warning --outfile="/out/app/db/$script.mjs" || exit 1; \
    done \
 && node_modules/.bin/esbuild lib/admin/scripts/create-admin.ts --bundle --platform=node --target=node24 --format=esm \
      --banner:js="import{createRequire}from'node:module';const require=createRequire(import.meta.url);" \
      --log-level=warning --outfile=/out/app/db/create-admin.mjs \
 && cp -a lib/db/migrations /out/app/db/migrations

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
# Ảnh upload của Thư viện ảnh (#162, MEDIA_STORAGE=local): thư mục rỗng của user node. compose.yaml gắn volume
# `media` vào đây; volume mới được Docker chép quyền sở hữu từ thư mục này, nên user node ghi được.
# Không dùng RUN mkdir/chown: stage runner không RUN (build arm64 không cần QEMU).
COPY --from=builder --chown=node:node /out/media ./media
ENV MEDIA_DIR=/app/media

# User `node` (uid 1000) có sẵn trong image node:alpine — không chạy bằng root.
USER node
EXPOSE 3000

# wget có sẵn trong busybox của alpine, nhẹ hơn khởi động thêm một tiến trình node.
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --start-interval=2s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/api/health" || exit 1

CMD ["node", "server.js"]
