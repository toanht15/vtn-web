#!/usr/bin/env bash
#
# Khôi phục Postgres của vtn-web từ một bản pg_dump (infra/backup-db.sh). XOÁ database hiện
# tại rồi nạp lại từ bản dump. Trước khi xoá, tự backup bản hiện tại (trừ khi --no-pre-backup).
#
#   /opt/vtn-web/infra/restore-db.sh /var/backups/vtn-web/vtn-web-20261216T023000Z.dump
#   /opt/vtn-web/infra/restore-db.sh r2:db/daily/vtn-web-20261216T023000Z.dump   # tải từ R2
#   /opt/vtn-web/infra/restore-db.sh --list-r2                                    # xem bản trên R2
#
# Tuỳ chọn: --yes (không hỏi lại), --no-pre-backup (DB hiện tại hỏng, không dump được).
# Hướng dẫn: docs/ops/vps-runbook.md → Khôi phục.

set -Eeuo pipefail

APP_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
cd "$APP_DIR"

die() { echo "[restore] LỖI: $*" >&2; exit 1; }
log() { echo "[restore] $*"; }

env_get() {
	local v
	v=$(grep -E "^$1=" .env 2>/dev/null | tail -n 1 | cut -d= -f2-) || true
	v=${v%\"}; v=${v#\"}; v=${v%\'}; v=${v#\'}
	printf '%s' "$v"
}

r2_setup() {
	bucket=$(env_get BACKUP_R2_BUCKET)
	local account
	account=$(env_get R2_ACCOUNT_ID)
	if [ -z "$bucket" ] || [ -z "$account" ]; then
		die "cần BACKUP_R2_BUCKET và R2_ACCOUNT_ID trong .env"
	fi
	export RCLONE_CONFIG_R2_TYPE=s3
	export RCLONE_CONFIG_R2_PROVIDER=Cloudflare
	export RCLONE_CONFIG_R2_ENDPOINT="https://$account.r2.cloudflarestorage.com"
	RCLONE_CONFIG_R2_ACCESS_KEY_ID=$(env_get R2_ACCESS_KEY_ID)
	RCLONE_CONFIG_R2_SECRET_ACCESS_KEY=$(env_get R2_SECRET_ACCESS_KEY)
	export RCLONE_CONFIG_R2_ACCESS_KEY_ID RCLONE_CONFIG_R2_SECRET_ACCESS_KEY
	if [ -z "$RCLONE_CONFIG_R2_ACCESS_KEY_ID" ] || [ -z "$RCLONE_CONFIG_R2_SECRET_ACCESS_KEY" ]; then
		die "thiếu R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY trong .env"
	fi
}

assume_yes=no
pre_backup=yes
source_arg=
while [ $# -gt 0 ]; do
	case "$1" in
	--yes) assume_yes=yes; shift ;;
	--no-pre-backup) pre_backup=no; shift ;;
	--list-r2)
		[ -f .env ] || die "không thấy $APP_DIR/.env"
		r2_setup
		rclone lsl "r2:$bucket/db/"
		exit 0
		;;
	-h | --help) sed -n '2,13p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
	-*) die "tuỳ chọn không hợp lệ: $1" ;;
	*) source_arg=$1; shift ;;
	esac
done
[ -n "$source_arg" ] || die "cần đường dẫn file dump hoặc r2:<khoá> (xem --help)"
[ -f .env ] || die "không thấy $APP_DIR/.env"

tmpdir=$(mktemp -d)
trap 'rm -rf "$tmpdir"' EXIT

if [[ "$source_arg" == r2:* ]]; then
	r2_setup
	dump="$tmpdir/$(basename "${source_arg#r2:}")"
	log "tải r2:$bucket/${source_arg#r2:}"
	rclone copyto "r2:$bucket/${source_arg#r2:}" "$dump"
else
	dump=$source_arg
fi
[ -s "$dump" ] || die "file dump rỗng hoặc không tồn tại: $dump"

docker compose up -d --wait db
docker compose exec -T db pg_restore --list <"$dump" >/dev/null || die "không đọc được $dump (không phải pg_dump -Fc?)"

db=$(env_get POSTGRES_DB)
if [ "$assume_yes" != yes ]; then
	printf 'Sẽ XOÁ database "%s" trên máy này và nạp lại từ %s. Gõ tên database để tiếp tục: ' "$db" "$source_arg"
	read -r answer
	[ "$answer" = "$db" ] || die "đã huỷ"
fi

if [ "$pre_backup" = yes ]; then
	log "backup bản hiện tại trước khi xoá"
	"$APP_DIR/infra/backup-db.sh" || die "backup trước khi khôi phục lỗi; dùng --no-pre-backup nếu DB hiện tại đã hỏng"
fi

app_running=no
if [ -n "$(docker compose ps --status running -q app)" ]; then
	app_running=yes
	log "dừng app để không ai ghi vào DB trong lúc khôi phục"
	docker compose stop app
fi

# dropdb --force ngắt mọi kết nối còn lại. Chạy trong container db nên dùng biến của chính nó.
docker compose exec -T db sh -c 'dropdb -U "$POSTGRES_USER" --if-exists --force "$POSTGRES_DB" &&
	createdb -U "$POSTGRES_USER" -O "$POSTGRES_USER" "$POSTGRES_DB"'
docker compose exec -T db sh -c 'exec pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --no-owner --exit-on-error' <"$dump"
log "đã nạp $source_arg vào database $db"

if [ "$app_running" = yes ]; then
	docker compose up -d --no-build --wait app
	log "app chạy lại"
fi
