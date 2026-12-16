# Runbook VPS: dựng máy, deploy, log, rollback, khôi phục

Áp dụng cho cả **staging** (Oracle Cloud Always Free, ARM) và **production** (VPS của owner, x86 hoặc
ARM). Hai máy dựng bằng cùng một script và chạy cùng một `docker compose` ([ADR-0008](../adr/0008-one-docker-image-staging-free-vps-production-owner-vps.md),
plan §9–§10). Mục tiêu: mất máy staging thì dựng lại được trong **dưới 30 phút**.

| | |
|---|---|
| Script dựng máy | [`infra/bootstrap.sh`](../../infra/bootstrap.sh), chạy lại bao nhiêu lần cũng được |
| Backup / khôi phục DB | [`infra/backup-db.sh`](../../infra/backup-db.sh), [`infra/restore-db.sh`](../../infra/restore-db.sh) |
| Thư mục app trên máy | `/opt/vtn-web`: `compose.yaml`, `Caddyfile`, `.env` (secret, quyền 600), `infra/*.sh`, `deploy-history.log` |
| Bản backup trên máy | `/var/backups/vtn-web/vtn-web-<UTC>.dump` (giữ 7 ngày) |
| User | `deploy`: đăng nhập bằng khoá SSH, nhóm `docker` + `sudo` không mật khẩu. Root và mật khẩu bị tắt |
| Container | `vtn-web-app-1`, `vtn-web-db-1`, `vtn-web-caddy-1` (compose project `vtn-web`) |

Các lệnh dưới chạy trên máy với user `deploy`, trong `/opt/vtn-web`, trừ khi ghi khác.

---

## 1. Dựng mới

Dùng khi có máy mới, hoặc máy cũ mất (Oracle thu hồi, VPS hỏng) và phải dựng lại.

### 1.1 Chuẩn bị (ngoài máy)

1. **Máy:** Ubuntu **24.04** LTS (22.04 cũng chạy), x86_64 hoặc arm64, tối thiểu 2 vCPU / 4 GB / 40 GB.
   Oracle: shape `VM.Standard.A1.Flex` (Ampere), image Canonical Ubuntu 24.04, user mặc định `ubuntu`.
2. **Khoá SSH** của người vận hành nạp vào máy lúc tạo (ô "SSH keys" của Oracle / VPS). Script chép các
   khoá này sang user `deploy`. Thêm khoá cho người khác: liệt kê tất cả vào một file rồi truyền
   `--authorized-keys`.
3. **Firewall của nhà cung cấp** (script không sửa được, phải làm trên web console):
   - Oracle: VCN → Security List → Ingress: TCP 22 từ IP của dev; TCP 80, 443 từ `0.0.0.0/0` (ufw trên máy
     đã lọc lại chỉ còn Cloudflare). Dùng Cloudflare Tunnel thì không mở 80/443.
   - VPS khác: nếu có "cloud firewall" thì mở tương tự.
4. **Chọn chế độ firewall** cho script:

   | `--firewall` | 80/443 mở cho | Khi nào dùng |
   |---|---|---|
   | `cloudflare` (mặc định) | chỉ dải IP Cloudflare | DNS trỏ thẳng về IP máy, bật proxy (mây cam) |
   | `tunnel` | không ai | Dùng Cloudflare Tunnel (máy không có IP công khai, hoặc máy dev dự phòng) |
   | `open` | mọi nơi | Thử nghiệm trước khi có domain, truy cập thẳng bằng IP |

   Cổng SSH (cổng sshd đang nghe, đọc từ `sshd -T`) luôn mở. Script cũng chặn được cổng do Docker publish
   (Docker tự ghi iptables nên bình thường vượt qua ufw).

### 1.2 Chạy script

Từ máy dev, ở thư mục gốc repo (đúng commit muốn dựng, thường là `main`):

```bash
# Chép phần cần thiết của repo lên máy (repo private nên không clone trên máy)
tar -czf - infra compose.yaml Caddyfile .env.example | ssh ubuntu@<IP> 'mkdir -p ~/vtn-web && tar -xzf - -C ~/vtn-web'

ssh ubuntu@<IP>
sudo ~/vtn-web/infra/bootstrap.sh --firewall cloudflare
# Dùng tunnel: sudo CLOUDFLARED_TOKEN=<token> ~/vtn-web/infra/bootstrap.sh --firewall tunnel --with-cloudflared
```

(`ubuntu` là user admin có sẵn của image; VPS chỉ có root thì `ssh root@<IP>` và chạy không cần `sudo`.)

Script mất khoảng 2–4 phút. Nó in từng bước; dòng `[x]` là lỗi và script dừng ngay. Sửa nguyên nhân rồi
chạy lại lệnh cũ: các bước đã xong được giữ nguyên. Xem `infra/bootstrap.sh --help` cho mọi tuỳ chọn.

**Ngay sau đó, trước khi đóng phiên SSH đang mở**, mở một terminal mới và thử:

```bash
ssh deploy@<IP> 'id && docker ps'
```

Vào được thì xong phần máy. Không vào được thì sửa từ phiên cũ (vẫn đang mở): kiểm tra
`/home/deploy/.ssh/authorized_keys` và `sudo sshd -T | grep -E 'permitrootlogin|passwordauth'`.

### 1.3 Cấu hình app

```bash
ssh deploy@<IP>
cd /opt/vtn-web
nano .env          # tạo từ .env.example lần đầu; POSTGRES_PASSWORD đã được sinh ngẫu nhiên
```

Điền các secret (danh sách đầy đủ: plan §9 và `.env.example`), thêm:

```
APP_IMAGE=ghcr.io/toanht15/vtn-web:<tag>
BACKUP_R2_BUCKET=vtn-web-staging          # production: vtn-web-prod
R2_ACCOUNT_ID=...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
```

Đăng nhập GHCR một lần (image private). Token: GitHub → Settings → Developer settings → Personal access
token (classic), chỉ quyền `read:packages`. Docker lưu token trong `~/.docker/config.json` của `deploy`.

```bash
docker login ghcr.io -u <github-user> --password-stdin   # dán token, Enter, Ctrl-D
```

Đổi máy (khác IP): sửa bản ghi DNS `A` trên Cloudflare (proxied) sang IP mới, hoặc với Tunnel thì token
cũ vẫn dùng được (Cloudflare chuyển sang connector mới).

> **IP khách cho rate-limit (#130):** `Caddyfile` chỉ tin header `CF-Connecting-IP` khi kết nối đến từ
> dải IP Cloudflare (hoặc dải nội bộ — cloudflared của chế độ Tunnel) và ghi IP đó vào `X-Real-IP` cho app.
> Cloudflare đổi dải IP thì sửa cả `trusted_proxies` trong `Caddyfile` lẫn firewall. Kiểm tra: gửi vài
> request rồi xem `docker compose exec db psql -U "$POSTGRES_USER" "$POSTGRES_DB" -c 'table rate_limits'`
> — mỗi khách một `key` riêng; nếu mọi request dồn vào một `key` thì app đang thấy IP của proxy.

> **SSL mode của Cloudflare:** Caddy hiện chỉ nghe HTTP cổng 80 (xem comment trong `Caddyfile`). Với DNS
> trỏ thẳng IP, phải để SSL mode **Flexible** cho tới khi có cert Origin CA ở Caddy (plan §9 muốn
> Full (strict)). Tunnel thì không có vấn đề này.

### 1.4 Chạy lần đầu

- **Máy mới, DB trống:** làm [§2 Deploy tay](#2-deploy-tay).
- **Dựng lại sau khi mất máy:** khôi phục DB trước rồi mới deploy — xem [§5.3](#53-khôi-phục-sang-máy-mới).

Kiểm tra lần cuối: `sudo ufw status verbose`, `systemctl list-timers vtn-web-backup.timer`, mở site qua
domain.

---

## 2. Deploy tay

Bình thường deploy tự động khi merge `main` (issue #134). Làm tay khi CI hỏng hoặc cần deploy gấp.

```bash
ssh deploy@<IP>
cd /opt/vtn-web

NEW=ghcr.io/toanht15/vtn-web:<tag>

# 1. Ghi lại image đang chạy để rollback
echo "$(date -Is) $(grep '^APP_IMAGE=' .env)" >> deploy-history.log

# 2. Kéo image mới trước, chưa đụng container đang chạy lẫn .env (pull lỗi thì dừng ở đây)
APP_IMAGE=$NEW docker compose pull app

# 3. Ghi image mới vào .env (thêm dòng nếu chưa có) rồi kiểm tra
grep -q '^#\? \?APP_IMAGE=' .env || echo 'APP_IMAGE=' >> .env
sed -i "s|^#\? \?APP_IMAGE=.*|APP_IMAGE=$NEW|" .env
grep '^APP_IMAGE=' .env

# 4. (Khi đã có migration DB, #127) chạy migration ở đây, trước khi khởi động app mới.
#    Production: backup trước khi migrate: infra/backup-db.sh

# 5. Khởi động lại, đợi healthcheck của app và Caddy
docker compose up -d --no-build --wait --wait-timeout 180

# 6. Smoke test
curl -fsS http://localhost/api/health && curl -fsSo /dev/null -w '%{http_code} /\n' http://localhost/ \
  && curl -fsSo /dev/null -w '%{http_code} /khoa-hoc\n' http://localhost/khoa-hoc
```

`--no-build` bắt buộc: `compose.yaml` có khối `build` cho máy dev, trên VPS không có mã nguồn để build.

Đổi `compose.yaml` hoặc `Caddyfile` (đã merge trên repo): chép bản mới lên rồi `up` lại.

```bash
# trên máy dev
scp compose.yaml Caddyfile deploy@<IP>:/opt/vtn-web/
# trên VPS
docker compose up -d --no-build --wait
```

(Chạy lại `bootstrap.sh` với bản repo mới cũng chép hai file này, cộng các script trong `infra/`.)

---

## 3. Xem log

```bash
docker compose ps                         # trạng thái + health từng container
docker compose logs -f --tail=200 app     # log Next.js (lỗi server, /api/chat, /api/lead)
docker compose logs -f --tail=200 caddy   # log truy cập (mọi request)
docker compose logs --since=1h db         # Postgres
docker compose logs --since=2026-12-16T08:00:00 app   # từ một mốc giờ (UTC)
```

Log container xoay vòng 5 × 10 MB mỗi container (`/etc/docker/daemon.json`), nên log cũ hơn vài ngày có
thể đã mất. Lỗi phía server cũng nằm ở Sentry (#132) khi đã bật.

Log của máy:

```bash
journalctl -u vtn-web-backup.service -n 50       # backup hằng ngày
systemctl list-timers vtn-web-backup.timer       # lần chạy trước/sau
sudo less /var/log/unattended-upgrades/unattended-upgrades.log   # bản vá tự động
sudo tail -f /var/log/ufw.log                    # gói tin bị firewall chặn
journalctl -u ssh -n 50                          # đăng nhập SSH
df -h / && docker system df                      # dung lượng đĩa
```

Dọn image cũ khi đầy đĩa: `docker image prune -a --filter "until=168h"` (giữ image 7 ngày gần nhất để
còn rollback).

---

## 4. Rollback

Quay về image trước đó: cùng các lệnh deploy, với tag cũ.

```bash
cd /opt/vtn-web
tail -n 5 deploy-history.log              # các image đã chạy, mới nhất ở cuối
docker images ghcr.io/toanht15/vtn-web    # image còn trên máy (không cần kéo lại)

OLD=ghcr.io/toanht15/vtn-web:<tag-cũ>
echo "$(date -Is) $(grep '^APP_IMAGE=' .env) (rollback)" >> deploy-history.log
APP_IMAGE=$OLD docker compose pull app    # bỏ qua nếu image còn trên máy
sed -i "s|^#\? \?APP_IMAGE=.*|APP_IMAGE=$OLD|" .env
docker compose up -d --no-build --wait --wait-timeout 180
curl -fsS http://localhost/api/health
```

Rollback **chỉ đổi code**, không đổi DB. Migration phải viết kiểu "mở rộng trước, thu hẹp sau" (plan §10)
để image cũ vẫn chạy trên schema mới. Nếu bản lỗi đã làm hỏng dữ liệu: khôi phục DB ([§5](#5-backup-và-khôi-phục))
về bản backup trước lần deploy đó.

Rollback file compose/Caddy: chép bản ở commit cũ (`git show <commit>:compose.yaml`) lên rồi `up` lại.

---

## 5. Backup và khôi phục

### 5.1 Backup chạy thế nào

- `vtn-web-backup.timer` gọi `infra/backup-db.sh` **02:30 mỗi ngày** (giờ máy, Asia/Ho_Chi_Minh; trễ ngẫu
  nhiên tới 15 phút; máy tắt lúc đó thì chạy bù khi bật).
- Máy chưa deploy lần nào (chưa có container `db`) thì script bỏ qua, không báo lỗi.
- Script `pg_dump -Fc` ngay trong container `db` → `/var/backups/vtn-web/`, đọc lại file để chắc không
  hỏng, xoá bản trên máy cũ hơn `BACKUP_KEEP_LOCAL_DAYS` (mặc định 7).
- Có `BACKUP_R2_BUCKET` trong `.env` thì chép lên R2: `db/daily/<file>`, và thêm `db/monthly/<file>` vào
  ngày 1 hằng tháng. **Chưa đặt R2 thì backup chỉ nằm trên máy — mất máy là mất backup.**
- Thời gian giữ trên R2 đặt bằng **lifecycle rule** của bucket (Cloudflare → R2 → bucket → Settings →
  Object lifecycle rules), làm tay một lần:

  | Bucket | Prefix | Xoá sau |
  |---|---|---|
  | `vtn-web-staging` | `db/daily/` | 7 ngày |
  | `vtn-web-prod` | `db/daily/` | 30 ngày |
  | `vtn-web-prod` | `db/monthly/` | 365 ngày (≈ 12 bản tháng) |

- API token R2 cho backup: quyền **Object Read & Write**, giới hạn đúng bucket đó.

Backup tay (vd trước một thay đổi lớn): `infra/backup-db.sh`. Kiểm tra backup đêm qua:
`journalctl -u vtn-web-backup.service --since yesterday` và `ls -lh /var/backups/vtn-web/`.

### 5.2 Khôi phục trên cùng máy

```bash
cd /opt/vtn-web
ls -lh /var/backups/vtn-web/                  # bản trên máy
infra/restore-db.sh --list-r2                 # bản trên R2

infra/restore-db.sh /var/backups/vtn-web/vtn-web-20261216T193000Z.dump
infra/restore-db.sh r2:db/daily/vtn-web-20261216T193000Z.dump      # tải từ R2
```

Script hỏi lại (gõ tên database để xác nhận), **backup bản hiện tại trước**, dừng `app`, xoá và tạo lại
database, `pg_restore`, rồi chạy lại `app`. DB hiện tại hỏng tới mức không dump được thì thêm
`--no-pre-backup`. Tên file theo giờ **UTC**.

### 5.3 Khôi phục sang máy mới

Máy cũ mất, dựng máy mới theo [§1](#1-dựng-mới) (dùng lại đúng giá trị `.env` cũ — lưu ở trình quản lý mật
khẩu của team — nhất là `POSTGRES_*` và `R2_*`), rồi trước lần deploy đầu:

```bash
cd /opt/vtn-web
docker compose pull
infra/restore-db.sh --no-pre-backup r2:db/daily/<bản mới nhất>
docker compose up -d --no-build --wait
```

Dữ liệu mất tối đa là từ lần backup cuối (≤ 24 giờ, plan O10).

### 5.4 Thử khôi phục mỗi quý (production)

Plan §9 yêu cầu thử khôi phục mỗi quý. Làm trên **staging**, không bao giờ trên production:

1. Trên staging: `infra/restore-db.sh r2:...` với một bản lấy từ bucket production (tải về máy dev rồi
   `scp`, hoặc dùng tạm R2 key đọc được bucket prod).
2. Mở staging, kiểm tra nội dung khớp production tại thời điểm backup.
3. Ghi ngày thử và kết quả vào issue theo dõi vận hành.

---

## 6. Việc vận hành khác

| Việc | Cách làm |
|---|---|
| Thêm / thu hồi khoá SSH | Sửa `/home/deploy/.ssh/authorized_keys` (mỗi dòng một khoá). Hoặc chạy lại script với `--authorized-keys FILE` (chỉ thêm, không xoá) |
| Đổi chế độ firewall, hoặc Cloudflare đổi dải IP | `sudo bootstrap.sh --firewall <mode> --reset-firewall` (xoá hết luật ufw rồi đặt lại; SSH vẫn mở) |
| Nâng cấp Docker | Docker **không** tự nâng cấp (chỉ kho security của Ubuntu tự vá). `sudo apt-get update && sudo apt-get install --only-upgrade docker-ce docker-ce-cli containerd.io docker-compose-plugin docker-buildx-plugin`. Nhờ `live-restore`, container vẫn chạy trong lúc nâng |
| Máy tự khởi động lại | Khi bản vá cần reboot, máy tự khởi động lại lúc **04:00**; container tự chạy lại (`restart: unless-stopped`). Tắt: chạy lại script với `--no-auto-reboot` |
| Cài / đổi token Cloudflare Tunnel | Lần đầu: `sudo CLOUDFLARED_TOKEN=<token> bootstrap.sh --firewall tunnel --with-cloudflared`. Đổi token: `sudo cloudflared service uninstall` rồi chạy lại lệnh đó. Public hostname trong dashboard trỏ về `http://localhost:80` |
| Xem luật firewall | `sudo ufw status verbose`; luật cho cổng Docker: `sudo iptables -S DOCKER-USER` và `sudo iptables -S ufw-user-forward` |

---

## 7. Script làm gì, không làm gì

`infra/bootstrap.sh` làm: cài gói, múi giờ `Asia/Ho_Chi_Minh`, unattended-upgrades (chỉ kho security,
tự reboot 04:00), Docker CE + compose plugin (kho apt chính thức của Docker, đúng kiến trúc máy), log
rotation, user `deploy`, SSH chỉ khoá + cấm root (file `/etc/ssh/sshd_config.d/00-vtn-hardening.conf`),
ufw + lọc cổng Docker publish (khối `vtn-web docker` trong `/etc/ufw/after*.rules`), gỡ luật REJECT có sẵn
của image Oracle (bản gốc: `/etc/iptables/rules.v4.vtn-orig`), thư mục `/opt/vtn-web`, timer backup,
tuỳ chọn cloudflared.

Không làm (phải làm tay): tạo máy, firewall/security list của nhà cung cấp, DNS và cài đặt Cloudflare
(Access, SSL mode, Tunnel hostname), điền `.env`, đăng nhập GHCR, lifecycle rule R2, deploy.

Đã thử: [`infra/test/run.sh`](../../infra/test/run.sh) dựng một container Ubuntu 24.04 có systemd đóng vai
máy trống, chạy script hai lần, kiểm SSH, firewall (cả cổng Docker publish), backup/khôi phục, và tuỳ chọn
deploy một image app. Workflow `Infra` chạy nó trên mỗi PR đụng `infra/`. Container không thay được máy
thật ở các điểm: không reboot, không có firewall của nhà cung cấp, không có luật iptables của image Oracle.
