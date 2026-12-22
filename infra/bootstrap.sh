#!/usr/bin/env bash
#
# Dựng máy Ubuntu LTS trống (x86_64 hoặc arm64) thành máy chạy được `docker compose` của
# vtn-web (issue #133, ADR-0008, plan §9). Staging: Oracle Cloud Always Free (ARM).
# Production: VPS của owner. Chạy lại bao nhiêu lần cũng được: bước nào đã xong thì giữ nguyên.
#
#   sudo infra/bootstrap.sh [tuỳ chọn]       # chạy từ bản sao repo đã chép lên máy
#
# Script làm:
#   1. Cài gói cần thiết, đặt múi giờ, bật cập nhật bảo mật tự động (unattended-upgrades)
#   2. Cài Docker Engine + compose plugin từ repo apt chính thức của Docker, xoay vòng log container
#   3. Tạo user deploy (nhóm docker + sudo không mật khẩu), chỉ đăng nhập bằng khoá SSH
#   4. Tắt SSH bằng mật khẩu và đăng nhập root
#   5. Firewall ufw: chỉ mở cổng SSH, cộng 80/443 cho Cloudflare (mặc định), cho mọi nơi, hoặc không
#      mở 80/443 nếu dùng Cloudflare Tunnel. Chặn cả cổng Docker publish (Docker vượt qua ufw)
#   6. Thư mục app (/opt/vtn-web): compose.yaml, Caddyfile, script backup, .env (chỉ tạo nếu chưa có)
#   7. Timer backup Postgres hằng ngày (infra/backup-db.sh)
#   8. Tuỳ chọn: cài cloudflared
#
# Hướng dẫn đầy đủ: docs/ops/vps-runbook.md

set -Eeuo pipefail

usage() {
	cat <<'EOF'
Cách dùng: sudo infra/bootstrap.sh [tuỳ chọn]

  --firewall MODE          cloudflare (mặc định): 80/443 chỉ mở cho dải IP Cloudflare
                           open: 80/443 mở cho mọi nơi
                           tunnel: không mở 80/443 (dùng Cloudflare Tunnel)
                           Cổng SSH (cổng sshd đang nghe, thường là 22) luôn mở.
  --reset-firewall         Xoá hết luật ufw rồi đặt lại. Dùng khi đổi --firewall hoặc
                           Cloudflare đổi dải IP.
  --authorized-keys FILE   File khoá SSH công khai cho user deploy (mỗi dòng một khoá).
                           Không có thì lấy khoá của user gọi sudo và của root.
  --deploy-user NAME       Tên user deploy (mặc định: deploy)
  --app-dir DIR            Thư mục app (mặc định: /opt/vtn-web)
  --timezone TZ            Múi giờ máy (mặc định: Asia/Ho_Chi_Minh)
  --auto-reboot-time HH:MM Giờ khởi động lại khi bản vá cần reboot (mặc định: 04:00)
  --no-auto-reboot         Không tự khởi động lại sau khi vá
  --with-cloudflared       Cài cloudflared. Có biến môi trường CLOUDFLARED_TOKEN thì cài luôn
                           service tunnel (sudo CLOUDFLARED_TOKEN=... infra/bootstrap.sh ...)
  -h, --help               In hướng dẫn này
EOF
}

# ---------- tham số ----------
FIREWALL_MODE=cloudflare
RESET_FIREWALL=no
AUTHORIZED_KEYS_FILE=
DEPLOY_USER=deploy
APP_DIR=/opt/vtn-web
TIMEZONE=Asia/Ho_Chi_Minh
AUTO_REBOOT=yes
AUTO_REBOOT_TIME=04:00
WITH_CLOUDFLARED=no

while [ $# -gt 0 ]; do
	case "$1" in
	--firewall) FIREWALL_MODE=${2:?Thiếu giá trị cho --firewall}; shift 2 ;;
	--reset-firewall) RESET_FIREWALL=yes; shift ;;
	--authorized-keys) AUTHORIZED_KEYS_FILE=${2:?Thiếu đường dẫn cho --authorized-keys}; shift 2 ;;
	--deploy-user) DEPLOY_USER=${2:?Thiếu tên cho --deploy-user}; shift 2 ;;
	--app-dir) APP_DIR=${2:?Thiếu đường dẫn cho --app-dir}; shift 2 ;;
	--timezone) TIMEZONE=${2:?Thiếu giá trị cho --timezone}; shift 2 ;;
	--auto-reboot-time) AUTO_REBOOT_TIME=${2:?Thiếu giờ cho --auto-reboot-time}; shift 2 ;;
	--no-auto-reboot) AUTO_REBOOT=no; shift ;;
	--with-cloudflared) WITH_CLOUDFLARED=yes; shift ;;
	-h | --help) usage; exit 0 ;;
	*) echo "Tuỳ chọn không hợp lệ: $1" >&2; usage >&2; exit 2 ;;
	esac
done

# Thư mục repo chứa script này: lấy compose.yaml, Caddyfile, .env.example, infra/*.sh từ đây.
REPO_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)

# ---------- tiện ích ----------
step() { printf '\n\033[1;35m==> %s\033[0m\n' "$*"; }
info() { printf '    %s\n' "$*"; }
warn() { printf '\033[1;33m[!] %s\033[0m\n' "$*" >&2; }
die() { printf '\033[1;31m[x] %s\033[0m\n' "$*" >&2; exit 1; }
trap 'die "Lỗi ở dòng $LINENO: $BASH_COMMAND"' ERR

# Ghi file chỉ khi nội dung khác. Trả 0 nếu có thay đổi, 1 nếu giữ nguyên.
# write_file ĐƯỜNG_DẪN MODE [CHỦ] <<< nội dung
write_file() {
	local path=$1 mode=$2 owner=${3:-root:root} tmp
	tmp=$(mktemp)
	cat >"$tmp"
	if [ -f "$path" ] && cmp -s "$tmp" "$path"; then
		rm -f "$tmp"
		# Nội dung giữ nguyên nhưng vẫn sửa quyền nếu bị đổi tay.
		chmod "$mode" "$path"
		chown "$owner" "$path"
		return 1
	fi
	install -D -m "$mode" -o "${owner%%:*}" -g "${owner##*:}" "$tmp" "$path"
	rm -f "$tmp"
	info "đã ghi $path"
	return 0
}

export DEBIAN_FRONTEND=noninteractive
# Ubuntu 22.04+ hỏi khởi động lại service sau khi cài gói; tự đồng ý để không treo.
export NEEDRESTART_MODE=a
APT_GET=(apt-get -y -q -o Dpkg::Options::=--force-confdef -o Dpkg::Options::=--force-confold)

# ---------- kiểm tra máy ----------
check_host() {
	step "Kiểm tra máy"
	[ "$(id -u)" -eq 0 ] || die "Cần chạy bằng root: sudo $0 $*"
	[ -r /etc/os-release ] || die "Không đọc được /etc/os-release"
	# shellcheck source=/dev/null
	. /etc/os-release
	[ "${ID:-}" = ubuntu ] || die "Script chỉ hỗ trợ Ubuntu (máy này: ${ID:-không rõ})"
	case "${VERSION_ID:-}" in
	22.04 | 24.04) ;;
	*) warn "Mới thử trên Ubuntu 22.04/24.04; máy này là ${VERSION_ID:-không rõ}. Vẫn chạy tiếp." ;;
	esac
	ARCH=$(dpkg --print-architecture)
	case "$ARCH" in
	amd64 | arm64) ;;
	*) die "Image vtn-web chỉ có amd64 và arm64; máy này là $ARCH" ;;
	esac
	case "$FIREWALL_MODE" in
	cloudflare | open | tunnel) ;;
	*) die "--firewall phải là cloudflare, open hoặc tunnel (nhận: $FIREWALL_MODE)" ;;
	esac
	[[ "$AUTO_REBOOT_TIME" =~ ^([01][0-9]|2[0-3]):[0-5][0-9]$ ]] || die "--auto-reboot-time phải dạng HH:MM"
	[[ "$DEPLOY_USER" =~ ^[a-z_][a-z0-9_-]*$ ]] || die "Tên user không hợp lệ: $DEPLOY_USER"
	if [ -n "$AUTHORIZED_KEYS_FILE" ] && [ ! -r "$AUTHORIZED_KEYS_FILE" ]; then
		die "Không đọc được $AUTHORIZED_KEYS_FILE"
	fi
	info "Ubuntu ${VERSION_ID} · $ARCH · firewall: $FIREWALL_MODE · user: $DEPLOY_USER · app: $APP_DIR"
}

# ---------- 1. gói, múi giờ, cập nhật tự động ----------
install_base() {
	step "Cài gói cơ bản"
	"${APT_GET[@]}" update
	"${APT_GET[@]}" install ca-certificates curl gnupg openssh-server sudo tzdata ufw \
		unattended-upgrades rclone

	[ -e "/usr/share/zoneinfo/$TIMEZONE" ] || die "Múi giờ không tồn tại: $TIMEZONE"
	if [ "$(readlink -f /etc/localtime)" != "$(readlink -f "/usr/share/zoneinfo/$TIMEZONE")" ]; then
		ln -sf "/usr/share/zoneinfo/$TIMEZONE" /etc/localtime
		info "múi giờ: $TIMEZONE"
	fi
	echo "$TIMEZONE" | write_file /etc/timezone 0644 || true
}

setup_unattended_upgrades() {
	step "Cập nhật bảo mật tự động (unattended-upgrades)"
	write_file /etc/apt/apt.conf.d/20auto-upgrades 0644 <<'EOF' || true
// Quản lý bởi infra/bootstrap.sh (vtn-web). Sửa ở repo rồi chạy lại script.
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::AutocleanInterval "7";
EOF
	local reboot=false
	if [ "$AUTO_REBOOT" = yes ]; then reboot=true; fi
	# Mặc định của Ubuntu chỉ lấy bản vá từ kho security của Ubuntu: Docker (kho riêng) KHÔNG
	# tự nâng cấp, tránh dockerd khởi động lại bất ngờ. Nâng Docker bằng tay (xem runbook).
	write_file /etc/apt/apt.conf.d/52vtn-unattended-upgrades 0644 <<EOF || true
// Quản lý bởi infra/bootstrap.sh (vtn-web). Sửa ở repo rồi chạy lại script.
// Container có restart: unless-stopped nên tự chạy lại sau khi máy khởi động.
Unattended-Upgrade::Automatic-Reboot "$reboot";
Unattended-Upgrade::Automatic-Reboot-Time "$AUTO_REBOOT_TIME";
Unattended-Upgrade::Remove-Unused-Kernel-Packages "true";
Unattended-Upgrade::Remove-Unused-Dependencies "true";
EOF
	systemctl enable --now unattended-upgrades.service >/dev/null 2>&1 ||
		warn "Không bật được unattended-upgrades.service (máy không chạy systemd?)"
}

# ---------- 2. Docker ----------
install_docker() {
	step "Docker Engine + compose plugin"
	# shellcheck source=/dev/null
	. /etc/os-release
	install -d -m 0755 /etc/apt/keyrings
	if [ ! -s /etc/apt/keyrings/docker.asc ]; then
		curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
		chmod 0644 /etc/apt/keyrings/docker.asc
	fi
	local codename=${UBUNTU_CODENAME:-$VERSION_CODENAME}
	if write_file /etc/apt/sources.list.d/docker.list 0644 <<EOF; then
deb [arch=$ARCH signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $codename stable
EOF
		"${APT_GET[@]}" update
	fi
	# Gói docker.io / podman-docker của Ubuntu xung đột với bản chính thức.
	local pkg old=()
	for pkg in docker.io docker-doc docker-compose docker-compose-v2 podman-docker containerd runc; do
		dpkg -s "$pkg" >/dev/null 2>&1 && old+=("$pkg")
	done
	if [ ${#old[@]} -gt 0 ]; then
		info "gỡ gói xung đột: ${old[*]}"
		"${APT_GET[@]}" remove "${old[@]}"
	fi
	"${APT_GET[@]}" install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

	# Log container mặc định không giới hạn → đầy ổ. live-restore: container vẫn chạy khi
	# dockerd khởi động lại (nâng cấp Docker).
	if write_file /etc/docker/daemon.json 0644 <<'EOF'; then
{
  "log-driver": "json-file",
  "log-opts": { "max-size": "10m", "max-file": "5" },
  "live-restore": true
}
EOF
		systemctl restart docker
	fi
	systemctl enable --now docker.service containerd.service >/dev/null
	info "$(docker --version) · $(docker compose version)"
}

# ---------- 3. user deploy ----------
# In ra các khoá công khai hợp lệ (bỏ phần tuỳ chọn đứng trước, vd command="..." của cloud image).
extract_keys() {
	grep -hoE '(ssh-(ed25519|rsa)|ecdsa-sha2-nistp(256|384|521)|sk-(ssh-ed25519|ecdsa-sha2-nistp256)@openssh\.com) [A-Za-z0-9+/]+={0,3}( [^"]*)?$' "$@" 2>/dev/null || true
}

setup_deploy_user() {
	step "User $DEPLOY_USER"
	if ! id "$DEPLOY_USER" >/dev/null 2>&1; then
		useradd --create-home --shell /bin/bash "$DEPLOY_USER"
		info "đã tạo user $DEPLOY_USER"
	fi
	usermod -aG docker,sudo "$DEPLOY_USER"
	# Không có mật khẩu nào dùng được. Đặt '*' thay vì '!' (khoá): sshd từ chối cả đăng nhập
	# bằng khoá với tài khoản bị khoá ở một số cấu hình (UsePAM no).
	if [ "$(getent shadow "$DEPLOY_USER" | cut -d: -f2)" != '*' ]; then
		usermod -p '*' "$DEPLOY_USER"
	fi

	# User không có mật khẩu nên sudo phải NOPASSWD. Nhóm docker vốn đã tương đương root,
	# nên quyền sudo không mở thêm bề mặt tấn công đáng kể.
	local sudoers=/etc/sudoers.d/90-vtn-deploy tmp
	tmp=$(mktemp)
	printf '# Quản lý bởi infra/bootstrap.sh (vtn-web)\n%s ALL=(ALL) NOPASSWD:ALL\n' "$DEPLOY_USER" >"$tmp"
	visudo -cqf "$tmp" || die "File sudoers sinh ra không hợp lệ"
	write_file "$sudoers" 0440 <"$tmp" || true
	rm -f "$tmp"

	# Khoá SSH: thêm khoá mới, giữ khoá đã có.
	local home ssh_dir auth sources=() key blob added=0
	home=$(getent passwd "$DEPLOY_USER" | cut -d: -f6)
	ssh_dir=$home/.ssh
	auth=$ssh_dir/authorized_keys
	install -d -m 0700 -o "$DEPLOY_USER" -g "$DEPLOY_USER" "$ssh_dir"
	[ -f "$auth" ] || install -m 0600 -o "$DEPLOY_USER" -g "$DEPLOY_USER" /dev/null "$auth"

	if [ -n "$AUTHORIZED_KEYS_FILE" ]; then
		sources+=("$AUTHORIZED_KEYS_FILE")
	else
		if [ -n "${SUDO_USER:-}" ] && [ "$SUDO_USER" != root ] && [ "$SUDO_USER" != "$DEPLOY_USER" ]; then
			sources+=("$(getent passwd "$SUDO_USER" | cut -d: -f6)/.ssh/authorized_keys")
		fi
		sources+=(/root/.ssh/authorized_keys)
	fi
	while IFS= read -r key; do
		[ -n "$key" ] || continue
		blob=$(awk '{print $2}' <<<"$key")
		if ! grep -qF -- "$blob" "$auth"; then
			echo "$key" >>"$auth"
			added=$((added + 1))
		fi
	done < <(extract_keys "${sources[@]}")
	chown "$DEPLOY_USER:$DEPLOY_USER" "$auth"
	chmod 0600 "$auth"

	local total
	total=$(extract_keys "$auth" | wc -l)
	info "khoá SSH của $DEPLOY_USER: $total (thêm mới $added)"
	# Chặn tự khoá mình ra ngoài: chưa có khoá nào thì không được tắt SSH mật khẩu / root.
	[ "$total" -gt 0 ] || die "User $DEPLOY_USER chưa có khoá SSH nào. Truyền --authorized-keys FILE rồi chạy lại."
}

# ---------- 4. SSH ----------
harden_ssh() {
	step "SSH: chỉ đăng nhập bằng khoá, cấm root"
	# File 00-* đọc trước 50-cloud-init.conf (cloud image đặt PasswordAuthentication yes ở đó),
	# và với sshd giá trị đọc đầu tiên thắng.
	local conf=/etc/ssh/sshd_config.d/00-vtn-hardening.conf
	grep -qE '^[[:space:]]*Include[[:space:]]+/etc/ssh/sshd_config\.d/\*\.conf' /etc/ssh/sshd_config ||
		die "/etc/ssh/sshd_config không Include sshd_config.d/*.conf; sửa tay trước khi chạy"
	local changed=no
	write_file "$conf" 0644 <<'EOF' && changed=yes
# Quản lý bởi infra/bootstrap.sh (vtn-web). Sửa ở repo rồi chạy lại script.
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitEmptyPasswords no
PubkeyAuthentication yes
X11Forwarding no
MaxAuthTries 3
EOF
	install -d -m 0755 /run/sshd
	sshd -t || die "Cấu hình sshd không hợp lệ; đã giữ nguyên dịch vụ đang chạy"
	if [ "$changed" = yes ]; then
		# Ubuntu 24.04 kích hoạt ssh qua socket: service có thể chưa chạy; kết nối mới vẫn đọc
		# cấu hình mới.
		systemctl try-reload-or-restart ssh.service 2>/dev/null || true
	fi
	local effective
	effective=$(sshd -T 2>/dev/null | grep -E '^(permitrootlogin|passwordauthentication|kbdinteractiveauthentication) ')
	grep -qx 'permitrootlogin no' <<<"$effective" || die "PermitRootLogin chưa là no:"$'\n'"$effective"
	grep -qx 'passwordauthentication no' <<<"$effective" || die "PasswordAuthentication chưa là no:"$'\n'"$effective"
	grep -qx 'kbdinteractiveauthentication no' <<<"$effective" || die "KbdInteractiveAuthentication chưa là no"
	info "permitrootlogin no · passwordauthentication no · kbdinteractiveauthentication no"
}

# ---------- 5. firewall ----------
# Máy Oracle Cloud có sẵn luật iptables (netfilter-persistent) chặn mọi cổng trừ 22 bằng một
# luật REJECT cuối chuỗi INPUT/FORWARD. Luật này đứng trước ufw nên ufw mở 80 cũng vô ích.
# Chỉ gỡ hai luật REJECT đó (ufw thay vai chặn mặc định); giữ chuỗi InstanceServices của Oracle.
remove_oracle_reject() {
	local file=/etc/iptables/rules.v4 rule
	local re='^-A (INPUT|FORWARD) -j REJECT --reject-with icmp-host-prohibited$'
	if [ -f "$file" ] && grep -qE "$re" "$file"; then
		[ -f "$file.vtn-orig" ] || cp -p "$file" "$file.vtn-orig"
		sed -i -E "/$re/d" "$file"
		info "gỡ luật REJECT của cloud image khỏi $file (bản gốc: $file.vtn-orig)"
	fi
	for rule in INPUT FORWARD; do
		while iptables -C "$rule" -j REJECT --reject-with icmp-host-prohibited 2>/dev/null; do
			iptables -D "$rule" -j REJECT --reject-with icmp-host-prohibited
		done
	done
}

# Docker tự ghi luật NAT cho cổng publish (Caddy :80) nên gói tin đi chuỗi FORWARD, không qua
# luật INPUT của ufw: "ufw deny 80" không chặn được. Khối dưới đặt trong /etc/ufw/after*.rules
# lọc ở chuỗi DOCKER-USER (Docker luôn đi qua trước): kết nối mới từ ngoài vào container chỉ
# được qua nếu khớp luật "ufw route allow". Luồng giữa các container (docker0/br-*) đi thẳng.
# ufw nạp after*.rules TRƯỚC user*.rules, nên phải tự khai báo chuỗi ufw-user-forward ở đây
# (user.rules nạp sau sẽ điền luật vào). Khối này phải là ASCII: ufw ghi lại file bằng codec ascii.
docker_ufw_block() {
	local fwd=$1
	cat <<EOF
# BEGIN vtn-web docker
# Managed by infra/bootstrap.sh: filter new inbound connections to Docker-published ports via "ufw route" rules.
*filter
:$fwd - [0:0]
:DOCKER-USER - [0:0]
-A DOCKER-USER -m conntrack --ctstate RELATED,ESTABLISHED -j RETURN
-A DOCKER-USER -i docker0 -j RETURN
-A DOCKER-USER -i br-+ -j RETURN
-A DOCKER-USER -j $fwd
-A DOCKER-USER -m conntrack --ctstate NEW -j DROP
-A DOCKER-USER -j RETURN
COMMIT
# END vtn-web docker
EOF
}

install_docker_ufw_block() {
	local file=$1 fwd=$2 tmp
	tmp=$(mktemp)
	# Bỏ khối cũ (nếu có) rồi gắn khối mới vào cuối.
	sed '/^# BEGIN vtn-web docker$/,/^# END vtn-web docker$/d' "$file" >"$tmp"
	docker_ufw_block "$fwd" >>"$tmp"
	local changed=1
	write_file "$file" 0640 <"$tmp" && changed=0
	rm -f "$tmp"
	return "$changed"
}

cloudflare_ranges() {
	local url cidr out=()
	for url in https://www.cloudflare.com/ips-v4 https://www.cloudflare.com/ips-v6; do
		while IFS= read -r cidr; do
			cidr=${cidr//[[:space:]]/}
			[ -n "$cidr" ] || continue
			[[ "$cidr" =~ ^[0-9a-fA-F:.]+/[0-9]{1,3}$ ]] || die "Dải IP Cloudflare lạ: $cidr"
			out+=("$cidr")
		done < <(curl -fsSL --retry 3 "$url")
	done
	[ ${#out[@]} -ge 10 ] || die "Không lấy đủ dải IP Cloudflare (${#out[@]} dải)"
	printf '%s\n' "${out[@]}"
}

setup_firewall() {
	step "Firewall (ufw, chế độ $FIREWALL_MODE)"
	remove_oracle_reject

	if [ "$RESET_FIREWALL" = yes ]; then
		info "xoá luật ufw cũ (--reset-firewall)"
		ufw --force reset >/dev/null
	fi

	# IPv6 bật để luật áp cho cả hai họ địa chỉ.
	sed -i -E 's/^IPV6=.*/IPV6=yes/' /etc/default/ufw
	ufw default deny incoming >/dev/null
	ufw default allow outgoing >/dev/null
	ufw default deny routed >/dev/null

	local reload=no
	install_docker_ufw_block /etc/ufw/after.rules ufw-user-forward && reload=yes
	install_docker_ufw_block /etc/ufw/after6.rules ufw6-user-forward && reload=yes

	# SSH luôn mở, đúng (các) cổng sshd đang nghe. Thêm trước khi bật ufw để không tự khoá.
	# Dùng allow chứ không limit: deploy tự động (#134) mở nhiều kết nối liền nhau từ một IP,
	# và SSH đã chỉ nhận khoá nên dò mật khẩu không có tác dụng.
	local port ssh_ports
	ssh_ports=$(sshd -T 2>/dev/null | awk '$1 == "port" {print $2}')
	[ -n "$ssh_ports" ] || die "Không đọc được cổng SSH từ sshd -T"
	for port in $ssh_ports; do
		ufw allow "$port/tcp" comment 'vtn-web ssh' >/dev/null
	done

	# "allow" cho tiến trình trên máy (cloudflared, docker-proxy IPv6); "route allow" cho gói
	# tin Docker NAT vào container. Cần cả hai.
	local cidr ranges
	case "$FIREWALL_MODE" in
	open)
		ufw allow proto tcp to any port 80,443 comment 'vtn-web web' >/dev/null
		ufw route allow proto tcp to any port 80,443 comment 'vtn-web web' >/dev/null
		;;
	cloudflare)
		# Lấy hết danh sách trước (không dùng process substitution: die trong đó không dừng script).
		ranges=$(cloudflare_ranges) || die "Không lấy được dải IP Cloudflare"
		for cidr in $ranges; do
			ufw allow proto tcp from "$cidr" to any port 80,443 comment 'vtn-web cloudflare' >/dev/null
			ufw route allow proto tcp from "$cidr" to any port 80,443 comment 'vtn-web cloudflare' >/dev/null
		done
		;;
	tunnel) info "không mở 80/443: Cloudflare Tunnel đi ra từ máy, không cần cổng vào" ;;
	esac

	if grep -q '^Status: active' <<<"$(ufw status)"; then
		if [ "$reload" = yes ]; then ufw reload >/dev/null; fi
	else
		ufw --force enable >/dev/null
	fi
	systemctl enable ufw.service >/dev/null 2>&1 || true
	iptables -S DOCKER-USER >/dev/null 2>&1 || die "Chuỗi DOCKER-USER chưa được nạp"
	info "SSH: cổng $(echo "$ssh_ports" | tr '\n' ' ')· $(ufw status | grep -c ' ALLOW') luật đang bật; xem: sudo ufw status verbose"
}

# ---------- 6. thư mục app ----------
setup_app_dir() {
	step "Thư mục app $APP_DIR"
	install -d -m 0750 -o "$DEPLOY_USER" -g "$DEPLOY_USER" "$APP_DIR" "$APP_DIR/infra"
	install -d -m 0750 -o "$DEPLOY_USER" -g "$DEPLOY_USER" /var/backups/vtn-web

	# compose.yaml, Caddyfile và script vận hành lấy theo bản repo đang chạy script này.
	# Deploy (#134) cũng chép lại hai file compose mỗi lần, nên ghi đè ở đây là đúng.
	local f
	for f in compose.yaml Caddyfile; do
		if [ -f "$REPO_DIR/$f" ]; then
			write_file "$APP_DIR/$f" 0644 "$DEPLOY_USER:$DEPLOY_USER" <"$REPO_DIR/$f" || true
		else
			warn "Không thấy $REPO_DIR/$f: chép tay vào $APP_DIR trước khi deploy"
		fi
	done
	for f in backup-db.sh restore-db.sh deploy.sh; do
		write_file "$APP_DIR/infra/$f" 0755 "$DEPLOY_USER:$DEPLOY_USER" <"$REPO_DIR/infra/$f" || true
	done

	# .env chứa secret: chỉ tạo lần đầu, không bao giờ ghi đè.
	local env=$APP_DIR/.env
	if [ ! -f "$env" ]; then
		[ -f "$REPO_DIR/.env.example" ] || die "Không thấy $REPO_DIR/.env.example để tạo .env"
		local pw
		pw=$(openssl rand -hex 24)
		(
			umask 077
			sed -E "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$pw/" "$REPO_DIR/.env.example" >"$env"
		)
		chown "$DEPLOY_USER:$DEPLOY_USER" "$env"
		info "đã tạo $env từ .env.example (POSTGRES_PASSWORD ngẫu nhiên). Điền các biến còn lại."
	else
		chown "$DEPLOY_USER:$DEPLOY_USER" "$env"
		chmod 0600 "$env"
		info "giữ nguyên $env đã có"
	fi
	# Tunnel: Caddy chỉ thấy IP nội bộ của cloudflared, phải bật biến này mới đếm rate-limit theo từng khách (#216).
	if [ "$FIREWALL_MODE" = tunnel ] && ! grep -q '^CADDY_EXTRA_TRUSTED_PROXIES=private_ranges' "$env"; then
		warn "Máy dùng Tunnel: thêm CADDY_EXTRA_TRUSTED_PROXIES=private_ranges vào $env, nếu không cả site chung một giới hạn 5 Lead/giờ"
	fi
}

# ---------- 7. backup ----------
setup_backup_timer() {
	step "Backup Postgres hằng ngày (systemd timer)"
	local changed=no
	write_file /etc/systemd/system/vtn-web-backup.service 0644 <<EOF && changed=yes
# Quản lý bởi infra/bootstrap.sh (vtn-web).
[Unit]
Description=vtn-web: pg_dump Postgres (local + R2)
Wants=network-online.target docker.service
After=network-online.target docker.service

[Service]
Type=oneshot
User=$DEPLOY_USER
WorkingDirectory=$APP_DIR
ExecStart=$APP_DIR/infra/backup-db.sh
EOF
	write_file /etc/systemd/system/vtn-web-backup.timer 0644 <<'EOF' && changed=yes
# Quản lý bởi infra/bootstrap.sh (vtn-web).
[Unit]
Description=vtn-web: backup Postgres hằng ngày

[Timer]
OnCalendar=*-*-* 02:30:00
RandomizedDelaySec=15m
Persistent=true

[Install]
WantedBy=timers.target
EOF
	if [ "$changed" = yes ]; then systemctl daemon-reload; fi
	systemctl enable --now vtn-web-backup.timer >/dev/null 2>&1
	info "lịch: $(systemctl show vtn-web-backup.timer -p TimersCalendar --value | sed 's/.*OnCalendar=//; s/ ;.*//')"
}

# ---------- 8. cloudflared (tuỳ chọn) ----------
install_cloudflared() {
	[ "$WITH_CLOUDFLARED" = yes ] || return 0
	step "cloudflared"
	install -d -m 0755 /usr/share/keyrings
	if [ ! -s /usr/share/keyrings/cloudflare-main.gpg ]; then
		curl -fsSL https://pkg.cloudflare.com/cloudflare-main.gpg -o /usr/share/keyrings/cloudflare-main.gpg
	fi
	if write_file /etc/apt/sources.list.d/cloudflared.list 0644 <<'EOF'; then
deb [signed-by=/usr/share/keyrings/cloudflare-main.gpg] https://pkg.cloudflare.com/cloudflared any main
EOF
		"${APT_GET[@]}" update
	fi
	"${APT_GET[@]}" install cloudflared
	info "$(cloudflared --version)"
	if [ -n "${CLOUDFLARED_TOKEN:-}" ]; then
		if systemctl list-unit-files cloudflared.service >/dev/null 2>&1 &&
			[ -f /etc/systemd/system/cloudflared.service ]; then
			info "service cloudflared đã có; giữ nguyên (đổi token: xem runbook)"
		else
			cloudflared service install "$CLOUDFLARED_TOKEN"
			info "đã cài service cloudflared"
		fi
	else
		info "chưa có CLOUDFLARED_TOKEN: cài service tunnel sau (xem runbook)"
	fi
}

main() {
	check_host "$@"
	install_base
	setup_unattended_upgrades
	install_docker
	setup_deploy_user
	harden_ssh
	setup_firewall
	setup_app_dir
	setup_backup_timer
	install_cloudflared

	step "Xong"
	cat <<EOF
    Bước tiếp theo (chi tiết ở docs/ops/vps-runbook.md):
      1. Mở phiên SSH MỚI bằng $DEPLOY_USER@<máy> và kiểm tra vào được, TRƯỚC khi đóng phiên này.
      2. Điền $APP_DIR/.env (secret, APP_IMAGE), đăng nhập GHCR, rồi deploy.
EOF
}

main "$@"
