#!/usr/bin/env bash
#
# Caddy lấy IP khách ở đâu (#216): X-Real-IP mà app nhận quyết định rate-limit và giới hạn đăng nhập.
# Chạy compose.yaml + Caddyfile + .env.example thật của repo trong một compose project riêng, thay app
# bằng một server in lại X-Real-IP. Không cần image app, không đụng project vtn-web đang chạy.
#
#   infra/test/caddy-client-ip.sh           # khoảng nửa phút

set -Eeuo pipefail

REPO_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
PROJECT=vtn-caddy-ip-test
CADDY_IMAGE=caddy:2-alpine
# /tmp chứ không $TMPDIR: Docker Desktop luôn chia sẻ được /tmp.
WORK=$(mktemp -d /tmp/vtn-caddy-ip.XXXXXX)

ok() { printf '\033[32m  ✓ %s\033[0m\n' "$*"; }
fail() { printf '\033[31m  ✗ %s\033[0m\n' "$*" >&2; exit 1; }
equal() { if [ "$2" = "$3" ]; then ok "$1 ($2)"; else fail "$1: cần '$3', nhận '$2'"; fi; }

dc() {
	env -u CADDY_EXTRA_TRUSTED_PROXIES -u HTTP_PORT -u APP_IMAGE docker compose -p "$PROJECT" \
		--project-directory "$WORK" -f "$WORK/compose.yaml" -f "$WORK/test.yaml" "$@"
}
cleanup() {
	dc down -v --remove-orphans >/dev/null 2>&1 || true
	rm -rf "$WORK"
}
trap cleanup EXIT

cp "$REPO_DIR/compose.yaml" "$REPO_DIR/Caddyfile" "$WORK/"
# {header.X-Real-IP} là header app nhận được, sau khi Caddy thật đã ghi đè.
printf ':3000 {\n\trespond "{header.X-Real-IP}"\n}\n' >"$WORK/echo.Caddyfile"
# Mạng `cloudflare` cho client một IP nằm trong dải Cloudflare (173.245.48.0/20); internal: không ra ngoài.
cat >"$WORK/test.yaml" <<'YAML'
services:
  app:
    volumes: ["./echo.Caddyfile:/etc/caddy/Caddyfile:ro"]
    healthcheck:
      test: ["CMD", "wget", "-q", "-O", "/dev/null", "http://127.0.0.1:3000/"]
      interval: 1s
  caddy:
    networks: [default, cloudflare]
networks:
  cloudflare:
    internal: true
    ipam:
      config: [{ subnet: 173.245.48.0/28 }]
YAML

# start [dòng .env]: đặt .env như trên máy thật rồi `up` lại, giống lúc người vận hành đổi biến.
start() {
	{
		cat "$REPO_DIR/.env.example"
		printf '\nAPP_IMAGE=%s\nHTTP_PORT=127.0.0.1:0\n%s\n' "$CADDY_IMAGE" "${1:-}"
	} >"$WORK/.env"
	dc up -d --no-deps --no-build --wait --wait-timeout 60 app caddy >"$WORK/up.log" 2>&1
}
must_start() { start "$@" || { cat "$WORK/up.log" >&2; dc logs caddy >&2; fail "compose không lên được"; }; }

# Kết nối từ IP nội bộ: gọi cổng publish trên máy, Caddy thấy gateway Docker — đúng đường cloudflared đi.
from_private() { curl -fsS --max-time 10 --retry 5 --retry-all-errors --retry-delay 1 "$@" "http://$(dc port caddy 80)/"; }
# Kết nối từ một IP trong dải Cloudflare.
from_cloudflare() {
	docker run --rm --network "${PROJECT}_cloudflare" "$CADDY_IMAGE" wget -q -T 10 -O - --header "CF-Connecting-IP: $1" http://caddy/
}

check_safe_mode() {
	local real
	real=$(from_private)
	[[ "$real" =~ ^(10|172|192)\. ]] || fail "client phải tới bằng IP nội bộ, nhận '$real'"
	equal "tự gửi CF-Connecting-IP từ IP nội bộ: không đổi được X-Real-IP" \
		"$(from_private -H 'CF-Connecting-IP: 203.0.113.11')" "$real"
	equal "tự gửi X-Real-IP, X-Forwarded-For: bị bỏ qua" \
		"$(from_private -H 'X-Real-IP: 203.0.113.9' -H 'X-Forwarded-For: 203.0.113.10')" "$real"
	equal "đến từ dải Cloudflare: nhận đúng IP khách" "$(from_cloudflare 198.51.100.7)" 198.51.100.7
}

echo "### Mặc định (.env không có CADDY_EXTRA_TRUSTED_PROXIES)"
must_start
check_safe_mode

echo "### Để trống (CADDY_EXTRA_TRUSTED_PROXIES=)"
must_start 'CADDY_EXTRA_TRUSTED_PROXIES='
check_safe_mode

echo "### Cloudflare Tunnel (CADDY_EXTRA_TRUSTED_PROXIES=private_ranges)"
must_start 'CADDY_EXTRA_TRUSTED_PROXIES=private_ranges'
equal "khách 1 qua Tunnel: nhận đúng IP" "$(from_private -H 'CF-Connecting-IP: 203.0.113.11')" 203.0.113.11
equal "khách 2 qua Tunnel: nhận đúng IP" "$(from_private -H 'CF-Connecting-IP: 198.51.100.7')" 198.51.100.7
equal "tự gửi thêm X-Real-IP: bị bỏ qua" \
	"$(from_private -H 'CF-Connecting-IP: 203.0.113.11' -H 'X-Real-IP: 9.9.9.9')" 203.0.113.11

echo "### Giá trị sai (CADDY_EXTRA_TRUSTED_PROXIES=true)"
if docker run --rm -e CADDY_EXTRA_TRUSTED_PROXIES=true -v "$WORK/Caddyfile:/etc/caddy/Caddyfile:ro" "$CADDY_IMAGE" \
	caddy validate --config /etc/caddy/Caddyfile >"$WORK/bad.log" 2>&1; then
	fail "Caddy nhận giá trị sai"
fi
grep -q "invalid IP address: 'true'" "$WORK/bad.log" || { cat "$WORK/bad.log" >&2; fail "Caddy lỗi vì lý do khác"; }
ok "Caddy báo lỗi cấu hình, không chạy ngầm ở chế độ khác"

echo "Đạt."
