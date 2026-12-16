#!/usr/bin/env bash
#
# Deploy một image app lên máy staging/production (issue #134, plan §10). Chạy trên máy, user deploy:
#
#   infra/deploy.sh ghcr.io/toanht15/vtn-web:<sha>      # deploy image đó
#   infra/deploy.sh --rollback                           # quay về image chạy tốt trước image hiện tại
#   infra/deploy.sh --smoke                              # chỉ chạy smoke test
#
# Các bước deploy:
#   1. (--config DIR) chép compose.yaml, Caddyfile, infra/*.sh mới từ DIR vào thư mục app
#   2. kéo image (bỏ qua nếu đã có trên máy)
#   3. (--backup, hoặc APP_ENV=production trong .env) backup DB
#   4. chạy migration của image MỚI (`docker compose run --rm migrate`); --seed: nạp nội dung mẫu sau đó
#   5. ghi APP_IMAGE mới vào .env, `docker compose up -d --wait`
#   6. smoke test qua Caddy: /api/health, /, /khoa-hoc
# Lỗi ở bước 1–4: dừng, app đang chạy không bị đụng tới (file cấu hình được trả lại).
# Lỗi ở bước 5–6: tự quay về image + cấu hình cũ, chạy lại smoke test, rồi thoát với mã lỗi.
# Migration KHÔNG được hoàn tác: migration phải viết kiểu "mở rộng trước, thu hẹp sau" (plan §10)
# để image cũ vẫn chạy được trên schema mới.
#
# Mỗi lần deploy ghi một dòng vào deploy-history.log: `<thời điểm> <deploy|rollback|auto-rollback> <ok|failed> <image>`.
# --rollback đọc file này để biết image trước.
#
# Tuỳ chọn:
#   --config DIR    thư mục chứa compose.yaml, Caddyfile, infra/ của bản mới (job deploy của CI chép lên)
#   --backup        backup DB trước khi migrate (mặc định bật khi APP_ENV=production)
#   --seed          sau migration, nạp nội dung mẫu từ lib/data (`node db/seed.mjs`). Chỉ cho staging
#                   mới dựng, DB trống: site cần nội dung (cài đặt site, banner) mới trả 200. Script
#                   seed từ chối khi APP_ENV=production
#   --app-dir DIR   thư mục app (mặc định: thư mục cha của infra/ chứa script này, hoặc $VTN_APP_DIR)
#   --ghcr-login USER  đọc token từ stdin, đăng nhập ghcr.io vào một DOCKER_CONFIG tạm, xoá khi xong
#                   (job CI truyền GITHUB_TOKEN như vậy: không để lại token nào trên máy)
#
# Không có --ghcr-login thì kéo image bằng đăng nhập sẵn có của user (`docker login ghcr.io`, runbook §1.3).

set -Eeuo pipefail

usage() { sed -n '3,35p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'; }

die() { echo "[deploy] LỖI: $*" >&2; exit 1; }
log() { echo "[deploy] $*"; }

MODE=deploy
IMAGE=
CONFIG_DIR=
BACKUP=
SEED=
GHCR_USER=
APP_DIR=${VTN_APP_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}
while [ $# -gt 0 ]; do
	case "$1" in
	--rollback) MODE=rollback; shift ;;
	--smoke) MODE=smoke; shift ;;
	--config) CONFIG_DIR=$(cd "${2:?--config cần thư mục}" && pwd); shift 2 ;;
	--backup) BACKUP=1; shift ;;
	--seed) SEED=1; shift ;;
	--app-dir) APP_DIR=${2:?--app-dir cần thư mục}; shift 2 ;;
	--ghcr-login) GHCR_USER=${2:?--ghcr-login cần user GitHub}; shift 2 ;;
	-h | --help) usage; exit 0 ;;
	-*) die "tuỳ chọn không hợp lệ: $1 (xem --help)" ;;
	*) [ -z "$IMAGE" ] || die "chỉ nhận một image"; IMAGE=$1; shift ;;
	esac
done

cd "$APP_DIR" || die "không vào được thư mục app $APP_DIR"
[ -f .env ] || die "không thấy $APP_DIR/.env (xem docs/ops/vps-runbook.md §1.3)"
HISTORY=$APP_DIR/deploy-history.log
PREV_CONFIG=$APP_DIR/.deploy-prev
CONFIG_FILES=(compose.yaml Caddyfile)

# Đọc một biến từ .env (dòng KEY=VALUE cuối cùng, bỏ ngoặc kép/đơn bao ngoài).
env_get() {
	local v
	v=$(grep -E "^$1=" .env 2>/dev/null | tail -n 1 | cut -d= -f2-) || true
	v=${v%\"}; v=${v#\"}; v=${v%\'}; v=${v#\'}
	printf '%s' "$v"
}

# Ghi APP_IMAGE vào .env: sửa dòng có sẵn (kể cả dòng mẫu đang comment), chưa có thì thêm.
set_env_image() {
	if ! grep -qE '^#? ?APP_IMAGE=' .env; then echo 'APP_IMAGE=' >>.env; fi
	sed -i -E "s|^#? ?APP_IMAGE=.*|APP_IMAGE=$1|" .env
}

record() { echo "$(date -Is) $1 $2 $3" >>"$HISTORY"; }

valid_image() { [[ "$1" =~ ^[a-z0-9][a-z0-9._/:@-]*$ ]]; }

smoke() {
	local port base health path
	port=$(env_get HTTP_PORT)
	base=http://127.0.0.1:${port:-80}
	# Caddy healthy chưa chắc đã nhận request ngay: thử lại vài lần trước khi coi là lỗi.
	local curl_opts=(-fsS --max-time 10 --retry 10 --retry-delay 2 --retry-all-errors)
	health=$(curl "${curl_opts[@]}" "$base/api/health") || { log "✗ /api/health không trả 200"; return 1; }
	[[ "$health" == *'"status":"ok"'* ]] || { log "✗ /api/health trả $health"; return 1; }
	log "✓ 200 /api/health"
	for path in / /khoa-hoc; do
		curl "${curl_opts[@]}" -o /dev/null "$base$path" || { log "✗ $path không trả 200"; return 1; }
		log "✓ 200 $path"
	done
}

compose_up() {
	docker compose up -d --no-build --remove-orphans --wait --wait-timeout "${DEPLOY_WAIT_TIMEOUT:-180}"
}

# Chép file bằng tên tạm + mv: file đích có inode mới. Ghi đè tại chỗ (cp) làm hỏng chính script này nếu
# bash đang đọc nó (bash đọc script từng đoạn trong lúc chạy).
put() { cp -p "$1" "$2.tmp.$$" && mv -f "$2.tmp.$$" "$2"; }

# Bản sao cấu hình hiện tại, để trả lại khi deploy lỗi.
save_config() {
	rm -rf "$PREV_CONFIG"
	mkdir -p "$PREV_CONFIG/infra"
	local f
	for f in "${CONFIG_FILES[@]}"; do [ ! -f "$f" ] || cp -p "$f" "$PREV_CONFIG/"; done
	cp -p infra/*.sh "$PREV_CONFIG/infra/" 2>/dev/null || true
}

install_config() {
	local src=$1 f
	for f in "${CONFIG_FILES[@]}"; do
		[ -f "$src/$f" ] || die "thiếu $src/$f"
	done
	save_config
	for f in "${CONFIG_FILES[@]}"; do put "$src/$f" "$f"; done
	mkdir -p infra
	for f in "$src"/infra/*.sh; do chmod 0755 "$f" 2>/dev/null || true; put "$f" "infra/${f##*/}"; done
	log "đã chép compose.yaml, Caddyfile, infra/*.sh từ $src"
}

restore_config() {
	[ -n "$CONFIG_DIR" ] && [ -d "$PREV_CONFIG" ] || return 0
	local f
	for f in "${CONFIG_FILES[@]}"; do [ ! -f "$PREV_CONFIG/$f" ] || put "$PREV_CONFIG/$f" "$f"; done
	for f in "$PREV_CONFIG"/infra/*.sh; do [ ! -f "$f" ] || put "$f" "infra/${f##*/}"; done
	log "đã trả lại compose.yaml, Caddyfile, infra/*.sh cũ"
}

# Image chạy tốt gần nhất khác image hiện tại, theo deploy-history.log.
previous_image() {
	local current=$1
	[ -f "$HISTORY" ] || return 1
	awk -v cur="$current" '
		($2 == "deploy" || $2 == "rollback" || $2 == "auto-rollback") && $3 == "ok" && $4 != cur { img = $4 }
		END { if (img == "") exit 1; print img }
	' "$HISTORY"
}

deploy() {
	local new=$1 action=$2 old
	valid_image "$new" || die "tên image không hợp lệ: $new"
	old=$(env_get APP_IMAGE)
	log "$action: ${old:-<chưa có>} → $new"

	# Từ đây tới khi đổi .env, lệnh nào lỗi thì trả lại cấu hình cũ; app đang chạy không bị đụng tới.
	rm -rf "$PREV_CONFIG"
	trap 'restore_config' ERR
	if [ -n "$CONFIG_DIR" ]; then install_config "$CONFIG_DIR"; fi

	if docker image inspect "$new" >/dev/null 2>&1; then
		log "image đã có trên máy, không kéo lại"
	else
		log "kéo image…"
		APP_IMAGE=$new docker compose pull --quiet app
	fi

	if [ -n "$BACKUP" ] || [ "$(env_get APP_ENV)" = production ]; then
		log "backup DB trước khi migrate…"
		infra/backup-db.sh
	fi

	log "chạy migration của image mới…"
	if ! APP_IMAGE=$new docker compose run --rm migrate; then
		restore_config
		record "$action" failed "$new"
		die "migration lỗi: chưa đổi gì ở app đang chạy"
	fi
	if [ -n "$SEED" ]; then
		log "nạp nội dung mẫu (--seed)…"
		if ! APP_IMAGE=$new docker compose run --rm migrate node db/seed.mjs; then
			restore_config
			record "$action" failed "$new"
			die "seed lỗi: chưa đổi gì ở app đang chạy"
		fi
	fi
	trap - ERR

	set_env_image "$new"
	log "khởi động lại…"
	if compose_up && smoke; then
		record "$action" ok "$new"
		log "✓ xong: đang chạy $new"
		return 0
	fi

	record "$action" failed "$new"
	docker compose ps --all || true
	docker compose logs --no-color --tail=60 app || true
	if [ -z "$old" ] || [ "$old" = "$new" ]; then
		restore_config
		die "$action $new lỗi và không có image cũ để quay về (.env vẫn ghi APP_IMAGE=$new): sửa rồi deploy lại"
	fi
	log "smoke test lỗi: quay về $old"
	set_env_image "$old"
	restore_config
	if compose_up && smoke; then
		record auto-rollback ok "$old"
		die "$action $new lỗi; đã quay về $old (đang chạy bình thường)"
	fi
	record auto-rollback failed "$old"
	die "$action $new lỗi và quay về $old cũng lỗi: xem docker compose logs, runbook §4"
}

# Hai lần deploy cùng lúc (CI + tay) sẽ giẫm lên nhau: đợi lượt trước xong.
exec 9>"$APP_DIR/.deploy.lock"
flock -w 600 9 || die "đợi quá 10 phút mà lượt deploy khác chưa xong"

if [ -n "$GHCR_USER" ]; then
	DOCKER_CONFIG=$(mktemp -d)
	export DOCKER_CONFIG
	trap 'rm -rf "$DOCKER_CONFIG"' EXIT
	docker login ghcr.io -u "$GHCR_USER" --password-stdin >/dev/null || die "đăng nhập ghcr.io lỗi"
fi

case "$MODE" in
smoke) smoke ;;
rollback)
	[ -z "$IMAGE" ] || die "--rollback không nhận image (muốn về một image cụ thể: infra/deploy.sh <image>)"
	current=$(env_get APP_IMAGE)
	target=$(previous_image "$current") || die "deploy-history.log không có image chạy tốt nào khác $current"
	deploy "$target" rollback
	;;
deploy)
	[ -n "$IMAGE" ] || { usage >&2; exit 2; }
	deploy "$IMAGE" deploy
	;;
esac
