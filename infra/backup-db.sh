#!/usr/bin/env bash
#
# Backup Postgres của vtn-web (plan §9): pg_dump dạng custom (-Fc) → /var/backups/vtn-web,
# rồi chép lên Cloudflare R2 nếu .env có cấu hình. Chạy hằng ngày bằng systemd timer
# vtn-web-backup.timer (infra/bootstrap.sh cài), hoặc tay:
#
#   /opt/vtn-web/infra/backup-db.sh
#
# Biến trong .env (cạnh compose.yaml):
#   POSTGRES_USER, POSTGRES_DB         bắt buộc (compose đã cần)
#   BACKUP_KEEP_LOCAL_DAYS             số ngày giữ bản trên máy (mặc định 7)
#   BACKUP_R2_BUCKET                   có thì chép lên R2, cần thêm 3 biến dưới
#   R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY
#
# Trên R2: db/daily/<file> mỗi ngày, thêm db/monthly/<file> vào ngày 1 hằng tháng. Thời gian
# giữ do lifecycle rule của bucket quyết định (xem docs/ops/vps-runbook.md → Backup).

set -Eeuo pipefail

APP_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
BACKUP_DIR=${BACKUP_DIR:-/var/backups/vtn-web}
cd "$APP_DIR"

die() { echo "[backup] LỖI: $*" >&2; exit 1; }
log() { echo "[backup] $*"; }

# Đọc một biến từ .env (dòng KEY=VALUE cuối cùng, bỏ ngoặc kép/đơn bao ngoài).
env_get() {
	local v
	v=$(grep -E "^$1=" .env 2>/dev/null | tail -n 1 | cut -d= -f2-) || true
	v=${v%\"}; v=${v#\"}; v=${v%\'}; v=${v#\'}
	printf '%s' "$v"
}

[ -f .env ] || die "không thấy $APP_DIR/.env"
if [ -z "$(docker compose ps --all -q db)" ]; then
	# Máy vừa dựng, chưa deploy lần nào: chưa có gì để backup. Không coi là lỗi để timer
	# không báo failed mỗi đêm trước lần deploy đầu.
	log "chưa có container db (chưa deploy lần nào): bỏ qua"
	exit 0
fi
[ -n "$(docker compose ps --status running -q db)" ] || die "service db không chạy (docker compose ps)"

keep_days=$(env_get BACKUP_KEEP_LOCAL_DAYS)
keep_days=${keep_days:-7}
[[ "$keep_days" =~ ^[0-9]+$ ]] || die "BACKUP_KEEP_LOCAL_DAYS phải là số"

mkdir -p "$BACKUP_DIR"
name="vtn-web-$(date -u +%Y%m%dT%H%M%SZ).dump"
file="$BACKUP_DIR/$name"
tmp="$file.partial"
trap 'rm -f "$tmp"' EXIT

# pg_dump chạy trong chính container db: đúng phiên bản Postgres, không cần cài client trên máy.
umask 077
docker compose exec -T db sh -c 'exec pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' >"$tmp"
# Đọc lại mục lục để chắc file không hỏng trước khi coi là bản backup.
docker compose exec -T db pg_restore --list <"$tmp" >/dev/null || die "file dump đọc lại không được"
mv "$tmp" "$file"
log "đã ghi $file ($(du -h "$file" | cut -f1))"

find "$BACKUP_DIR" -maxdepth 1 -name 'vtn-web-*.dump' -mtime +"$keep_days" -print -delete |
	sed 's/^/[backup] xoá bản cũ: /'

bucket=$(env_get BACKUP_R2_BUCKET)
if [ -z "$bucket" ]; then
	log "chưa đặt BACKUP_R2_BUCKET: chỉ giữ bản trên máy (chưa đạt yêu cầu plan §9)"
	exit 0
fi

account=$(env_get R2_ACCOUNT_ID)
[ -n "$account" ] || die "thiếu R2_ACCOUNT_ID"
# Cấu hình rclone qua biến môi trường: secret không nằm trên dòng lệnh hay trong file config.
export RCLONE_CONFIG_R2_TYPE=s3
export RCLONE_CONFIG_R2_PROVIDER=Cloudflare
export RCLONE_CONFIG_R2_ENDPOINT="https://$account.r2.cloudflarestorage.com"
RCLONE_CONFIG_R2_ACCESS_KEY_ID=$(env_get R2_ACCESS_KEY_ID)
RCLONE_CONFIG_R2_SECRET_ACCESS_KEY=$(env_get R2_SECRET_ACCESS_KEY)
export RCLONE_CONFIG_R2_ACCESS_KEY_ID RCLONE_CONFIG_R2_SECRET_ACCESS_KEY
export RCLONE_CONFIG_R2_NO_CHECK_BUCKET=true
if [ -z "$RCLONE_CONFIG_R2_ACCESS_KEY_ID" ] || [ -z "$RCLONE_CONFIG_R2_SECRET_ACCESS_KEY" ]; then
	die "thiếu R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY"
fi

rclone copyto --s3-no-check-bucket "$file" "r2:$bucket/db/daily/$name"
log "đã chép lên r2:$bucket/db/daily/$name"
if [ "$(date -u +%d)" = 01 ]; then
	rclone copyto --s3-no-check-bucket "$file" "r2:$bucket/db/monthly/$name"
	log "đã chép lên r2:$bucket/db/monthly/$name"
fi
