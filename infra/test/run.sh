#!/usr/bin/env bash
#
# Thử infra/bootstrap.sh trên một "máy Ubuntu 24.04 trống" chạy local: container có systemd,
# privileged (cần cho ufw/iptables và Docker lồng bên trong). Không thay được máy thật (không
# có kernel riêng, không reboot, không có firewall của nhà cung cấp) nhưng chạy đúng từng bước.
#
#   infra/test/run.sh                       # bootstrap 2 lần + kiểm SSH, firewall, backup/restore
#   infra/test/run.sh --app-image vtn-web:local   # thêm: deploy tay image app đã build sẵn
#   KEEP=1 infra/test/run.sh                # giữ container lại để vào xem: docker exec -it vtn-vps-test bash
#
# Cần Docker trên máy chạy test. Kiến trúc container = kiến trúc máy (Mac M-series → arm64,
# GitHub runner → amd64).

set -Eeuo pipefail

APP_IMAGE=
while [ $# -gt 0 ]; do
	case "$1" in
	--app-image) APP_IMAGE=${2:?}; shift 2 ;;
	*) echo "tuỳ chọn không hợp lệ: $1" >&2; exit 2 ;;
	esac
done

REPO_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
NAME=vtn-vps-test
IMAGE=vtn-vps-test:24.04
WORK=$(mktemp -d)
pass=0

step() { printf '\n\033[1;36m### %s\033[0m\n' "$*"; }
ok() { pass=$((pass + 1)); printf '\033[32m  ✓ %s\033[0m\n' "$*"; }
fail() { printf '\033[31m  ✗ %s\033[0m\n' "$*" >&2; exit 1; }
# check "mô tả" lệnh...  → ✓ nếu lệnh thành công, ✗ và dừng nếu không.
check() { local d=$1; shift; if "$@"; then ok "$d"; else fail "$d"; fi; }
# refute "mô tả" lệnh... → ✓ nếu lệnh THẤT BẠI.
refute() { local d=$1; shift; if "$@"; then fail "$d"; else ok "$d"; fi; }
vm() { docker exec "$NAME" "$@"; }
vm_deploy() { docker exec -u deploy -w /opt/vtn-web "$NAME" "$@"; }

cleanup() {
	rm -rf "$WORK"
	docker rm -f fwclient >/dev/null 2>&1 || true
	if [ -z "${KEEP:-}" ]; then docker rm -f "$NAME" >/dev/null 2>&1 || true; fi
}
trap cleanup EXIT

step "Dựng máy Ubuntu 24.04 trống ($(docker version -f '{{.Server.Arch}}'))"
docker build -q -t "$IMAGE" "$REPO_DIR/infra/test" >/dev/null
docker rm -f "$NAME" >/dev/null 2>&1 || true
# Docker lồng bên trong cần /var/lib/docker và /var/lib/containerd (Docker 29 lưu image ở đây)
# là volume thật: overlayfs không chồng được lên overlayfs của container.
docker run -d --name "$NAME" --hostname vps-test --privileged --cgroupns=private \
	--tmpfs /run --tmpfs /run/lock -v /var/lib/docker -v /var/lib/containerd "$IMAGE" >/dev/null
for _ in $(seq 60); do
	state=$(vm systemctl is-system-running 2>/dev/null || true)
	case "$state" in running | degraded) break ;; esac
	sleep 1
done
echo "systemd: $state"

# Khoá SSH của "admin": user ubuntu có khoá; root có khoá kèm command= như cloud image.
ssh-keygen -q -t ed25519 -N '' -C admin@test -f "$WORK/id"
pub=$(cat "$WORK/id.pub")
vm bash -c "install -d -m700 -o ubuntu -g ubuntu /home/ubuntu/.ssh &&
	echo '$pub' > /home/ubuntu/.ssh/authorized_keys && chown ubuntu: /home/ubuntu/.ssh/authorized_keys &&
	install -d -m700 /root/.ssh &&
	echo 'no-port-forwarding,command=\"echo Please login as ubuntu;sleep 10;exit 142\" $pub' > /root/.ssh/authorized_keys &&
	echo 'ubuntu:ubuntu-pw' | chpasswd"
docker cp "$WORK/id" "$NAME:/tmp/admin_key"
vm chmod 600 /tmp/admin_key

# Chép đúng những gì runbook bảo chép lên máy.
vm mkdir -p /tmp/vtn-web
tar -C "$REPO_DIR" -cf - infra compose.yaml Caddyfile .env.example | docker exec -i "$NAME" tar -C /tmp/vtn-web -xf -

run_bootstrap() {
	local log=$1; shift
	local start=$SECONDS
	local rc=0
	vm sudo -u ubuntu sudo /tmp/vtn-web/infra/bootstrap.sh "$@" >"$log" 2>&1 || rc=$?
	if [ -n "${LOG_DIR:-}" ]; then cp "$log" "$LOG_DIR/"; fi
	if [ "$rc" -ne 0 ]; then
		tail -40 "$log"
		fail "bootstrap.sh $* lỗi"
	fi
	echo "  ($((SECONDS - start)) giây)"
}

step "Lần 1: bootstrap.sh --firewall cloudflare"
run_bootstrap "$WORK/run1.log" --firewall cloudflare
ok "lần 1 chạy xong"

step "Lần 2: chạy lại y hệt"
run_bootstrap "$WORK/run2.log" --firewall cloudflare
ok "lần 2 chạy xong"
refute "lần 2 không sửa file nào" grep -E 'đã (ghi|tạo|gỡ)' "$WORK/run2.log"

step "SSH"
eff=$(vm sshd -T)
has() { grep -q -- "$1" <<<"$2"; }
check "sshd -T: permitrootlogin no" has '^permitrootlogin no$' "$eff"
check "sshd -T: passwordauthentication no" has '^passwordauthentication no$' "$eff"
check "sshd -T: kbdinteractiveauthentication no" has '^kbdinteractiveauthentication no$' "$eff"
ssh_opts=(-o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o BatchMode=yes -o ConnectTimeout=5)
groups=$(vm ssh "${ssh_opts[@]}" -i /tmp/admin_key deploy@127.0.0.1 'id -nG' || true)
check "deploy đăng nhập bằng khoá, thuộc nhóm sudo + docker ($groups)" test "$groups" = "deploy sudo docker"
check "deploy chạy được sudo (không mật khẩu) và docker" \
	vm ssh "${ssh_opts[@]}" -i /tmp/admin_key deploy@127.0.0.1 'sudo -n true && docker ps -q'
out=$(vm ssh "${ssh_opts[@]}" -o PreferredAuthentications=none ubuntu@127.0.0.1 true 2>&1 || true)
check "server chỉ mời publickey (không password / keyboard-interactive)" has 'Permission denied (publickey)\.' "$out"
refute "root bị từ chối kể cả có khoá" vm ssh "${ssh_opts[@]}" -i /tmp/admin_key root@127.0.0.1 true

step "Cập nhật tự động"
apt_conf=$(vm apt-config dump)
check "Unattended-Upgrade::Automatic-Reboot true" has 'Unattended-Upgrade::Automatic-Reboot "true"' "$apt_conf"
check "APT::Periodic::Unattended-Upgrade 1" has 'APT::Periodic::Unattended-Upgrade "1"' "$apt_conf"
check "unattended-upgrades.service enabled" vm systemctl is-enabled -q unattended-upgrades.service

step "Docker, thư mục app, timer backup"
check "$(vm docker --version)" vm docker compose version
check "vtn-web-backup.timer enabled" vm systemctl is-enabled -q vtn-web-backup.timer
check ".env 600, chủ deploy" test "$(vm stat -c '%a %U' /opt/vtn-web/.env)" = "600 deploy"
check "POSTGRES_PASSWORD ngẫu nhiên" vm grep -qE '^POSTGRES_PASSWORD=[0-9a-f]{48}$' /opt/vtn-web/.env

# Firewall: một container khác trên mạng Docker của máy test đóng vai "Internet" (IP không
# thuộc Cloudflare). Trong máy test chạy web server publish cổng 80 giống Caddy.
step "Firewall"
check "ufw active" has 'Status: active' "$(vm ufw status)"
check "DOCKER-USER chuyển qua ufw-user-forward" has 'ufw-user-forward' "$(vm iptables -S DOCKER-USER)"
check "cổng SSH 22 mở trong ufw" has '22/tcp .*ALLOW' "$(vm ufw status)"
check "luật route cho Cloudflare đã nạp" has '173.245.48.0/20' "$(vm iptables -S ufw-user-forward)"
vm_deploy docker run -d --name fwweb -p 80:80 busybox httpd -f -p 80 -h /etc >/dev/null
vm_ip=$(docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' "$NAME")
probe() { docker run --rm --name fwclient busybox wget -q -T 3 -O /dev/null "http://$vm_ip/hostname" 2>/dev/null; }
# Đợi web server lên trước, để "bị chặn" không đạt nhầm chỉ vì server chưa chạy.
check "trên máy gọi được localhost:80" vm curl -fsS --retry 5 --retry-connrefused -o /dev/null http://127.0.0.1/hostname
check "probe tới được máy test (cổng 22)" docker run --rm busybox nc -z -w 3 "$vm_ip" 22
refute "chế độ cloudflare: IP ngoài Cloudflare bị chặn ở cổng 80 (Docker publish)" probe

step "Lần 3: đổi sang --firewall open --reset-firewall"
run_bootstrap "$WORK/run3.log" --firewall open --reset-firewall
check "chế độ open: vào được cổng 80 từ ngoài" probe
refute "reset xoá luật Cloudflare cũ" has '173.245.48.0/20' "$(vm iptables -S ufw-user-forward)"
vm_deploy docker rm -f fwweb >/dev/null

step "Backup / khôi phục Postgres"
# shellcheck disable=SC2016 # biến được container db mở rộng, không phải shell này
psql() { vm_deploy docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc "$0"' "$1"; }
check "máy chưa deploy: backup bỏ qua, không lỗi" vm systemctl start vtn-web-backup.service
vm_deploy docker compose up -d --wait db >/dev/null 2>&1
psql "create table t(v text); insert into t values ('v1');" >/dev/null
vm_deploy infra/backup-db.sh
first=$(vm bash -c 'ls -1 /var/backups/vtn-web/*.dump | head -1')
psql "update t set v = 'v2';" >/dev/null
sleep 1 # tên file theo giây: bản backup trước khi khôi phục không trùng tên
vm_deploy infra/restore-db.sh --yes "$first"
check "khôi phục về đúng dữ liệu lúc backup" test "$(psql 'select v from t')" = v1
check "đã tự backup trước khi khôi phục" test "$(vm bash -c 'ls /var/backups/vtn-web/*.dump | wc -l')" -ge 2
check "vtn-web-backup.service (đơn vị timer gọi) chạy được" vm systemctl start vtn-web-backup.service

if [ -n "$APP_IMAGE" ]; then
	step "Deploy tay image $APP_IMAGE"
	docker save "$APP_IMAGE" | docker exec -i "$NAME" docker load >/dev/null
	vm_deploy sed -i -E "s|^#? ?APP_IMAGE=.*|APP_IMAGE=$APP_IMAGE|" .env
	if ! vm_deploy docker compose up -d --no-build --wait --wait-timeout 180 >/dev/null 2>&1; then
		vm_deploy docker compose logs --no-color | tail -40
		fail "compose up"
	fi
	check "/api/health qua Caddy" test "$(vm curl -fsS http://127.0.0.1/api/health)" = '{"status":"ok"}'
	for path in / /khoa-hoc; do
		check "200 $path" vm curl -fsS -o /dev/null "http://127.0.0.1$path"
	done
fi

step "Tất cả $pass kiểm tra đạt"
