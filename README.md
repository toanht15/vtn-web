# vtn-web

Site tuyển sinh của **Việt Tinh Nguyên** (Next.js 16 · React 19 · Tailwind CSS v4).
Hướng dẫn cho người và AI agent viết code nằm ở [`AGENTS.md`](AGENTS.md); thuật ngữ nghiệp vụ ở
[`CONTEXT.md`](CONTEXT.md); kế hoạch lên production ở [`docs/plan/production-plan.md`](docs/plan/production-plan.md).

## Chạy khi phát triển

Cần Node theo `.nvmrc` và pnpm 9 (`corepack enable` là có đúng phiên bản trong `package.json`).

Site đọc Khoá học từ Postgres, nên `pnpm dev` cần một DB đã migrate + seed (Postgres của compose; máy đã
có Postgres chiếm cổng 5432 thì đặt `POSTGRES_HOST_PORT` trong `.env`, xem [`docs/db.md`](docs/db.md)):

```bash
pnpm install
cp .env.example .env   # rồi điền giá trị cần dùng
docker compose -f compose.yaml -f compose.dev.yaml up -d db
pnpm db:migrate && pnpm db:seed
pnpm dev               # http://localhost:3000
```

Trước khi mở PR, chạy giống CI: `pnpm lint && pnpm typecheck && pnpm test && pnpm test:db && pnpm build && pnpm test:e2e`.

## Chạy bằng Docker

Cả site đóng thành một Docker image, chạy giống nhau ở local, staging và production
([ADR-0008](docs/adr/0008-one-docker-image-staging-free-vps-production-owner-vps.md)).
Cần Docker Engine 25+ với Compose v2 (Docker Desktop bản mới là đủ).

```bash
cp .env.example .env   # lần đầu; biến nào để trống thì tính năng đó tắt (vd chat AI)
docker compose up --build
```

Mở <http://localhost>. Cổng 80 bận thì đặt `HTTP_PORT=8080` trong `.env` rồi mở <http://localhost:8080>.

`compose.yaml` chạy ba service:

| Service | Image | Việc |
|---|---|---|
| `caddy` | `caddy:2-alpine` | Reverse proxy, cổng duy nhất mở ra máy host. Cấu hình ở `Caddyfile` |
| `app` | build từ `Dockerfile` | Next.js `output: "standalone"`, chạy user `node` (không phải root), có `HEALTHCHECK` gọi `/api/health` |
| `db` | `postgres:17-alpine` | Database, dữ liệu nằm ở volume `pgdata`. Site đọc Khoá học, Đợt, Danh mục, Trường từ đây; DB mới dựng cần `migrate` + seed (xem [`docs/db.md`](docs/db.md)) |

Lệnh hay dùng:

```bash
docker compose up -d --build --wait   # chạy nền, chờ mọi service healthy
docker compose ps                     # trạng thái + health
docker compose logs -f app            # log của app
curl http://localhost/api/health      # {"status":"ok"}
docker compose exec db sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB"'
docker compose down                   # dừng; thêm -v để xoá luôn dữ liệu Postgres
```

Ghi chú:

- Biến môi trường được đọc **lúc chạy** từ `.env`, không nằm trong image. Sửa `.env` xong chỉ cần
  `docker compose up -d` (không cần build lại). Không truyền secret qua `--build-arg`.
- Ngoại lệ: biến `NEXT_PUBLIC_*` (vd `NEXT_PUBLIC_SENTRY_DSN`) được nhúng vào bundle **lúc build**.
  Sửa chúng trong `.env` thì phải `docker compose up --build` lại.
- `.env` chứa secret, không commit (đã có trong `.gitignore` và `.dockerignore`).
- Image build được cho `linux/amd64` và `linux/arm64` (staging là máy Oracle ARM). Workflow
  `.github/workflows/docker.yml` build cả hai kiến trúc và chạy thử compose, chưa push image.
- Cloudflare đứng phía trước lo TLS, nên Caddy chỉ nghe HTTP cổng 80.
