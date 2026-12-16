# Máy "Ubuntu 24.04 trống" giả lập để thử infra/bootstrap.sh (infra/test/run.sh).
# Có systemd và sshd như cloud image; mọi thứ khác do bootstrap.sh cài.
FROM ubuntu:24.04
ENV container=docker
RUN apt-get update \
 && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
      systemd systemd-sysv openssh-server openssh-client sudo iproute2 \
 && rm -rf /var/lib/apt/lists/* \
 # Image Docker của Ubuntu chặn khởi động service khi cài gói; cloud image thì không.
 && rm -f /usr/sbin/policy-rc.d \
 && systemctl enable ssh.service \
 # Giống cloud image: user admin có sudo, root có authorized_keys kiểu "đăng nhập bằng ubuntu".
 && echo 'PasswordAuthentication yes' > /etc/ssh/sshd_config.d/50-cloud-init.conf \
 && echo 'ubuntu ALL=(ALL) NOPASSWD:ALL' > /etc/sudoers.d/90-cloud-init-users
STOPSIGNAL SIGRTMIN+3
CMD ["/sbin/init"]
