# Runbook VPS: dựng máy, deploy, log, rollback, khôi phục

Áp dụng cho cả **staging** (Oracle Cloud Always Free, ARM) và **production** (VPS của owner, x86 hoặc
ARM). Hai máy dựng bằng cùng một script và chạy cùng một `docker compose` ([ADR-0008](../adr/0008-one-docker-image-staging-free-vps-production-owner-vps.md),
plan §9–§10). Mục tiêu: mất máy staging thì dựng lại được trong **dưới 30 phút**.

| | |
|---|---|
| Script dựng máy | [`infra/bootstrap.sh`](../../infra/bootstrap.sh), chạy lại bao nhiêu lần cũng được |
| Deploy / rollback | [`infra/deploy.sh`](../../infra/deploy.sh): CI gọi khi merge `main` ([§8](#8-deploy-tự-động-từ-github-actions)), tay cũng dùng được |
| Backup / khôi phục DB | [`infra/backup-db.sh`](../../infra/backup-db.sh), [`infra/restore-db.sh`](../../infra/restore-db.sh) |
| Thư mục app trên máy | `/opt/vtn-web`: `compose.yaml`, `Caddyfile`, `.env` (secret, quyền 600), `infra/*.sh`, `deploy-history.log` |
| Bản backup trên máy | `/var/backups/vtn-web/vtn-web-<UTC>.dump` (giữ 7 ngày) |
| User | `deploy`: đăng nhập bằng khoá SSH, nhóm `docker` + `sudo` không mật khẩu. Root và mật khẩu bị tắt |
| Container | `vtn-web-app-1`, `vtn-web-db-1`, `vtn-web-caddy-1`, `vtn-web-migrate-1` (chạy migration rồi thoát) (compose project `vtn-web`) |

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
   | `tunnel` | không ai | Dùng Cloudflare Tunnel (máy không có IP công khai, hoặc máy dev dự phòng). Phải đặt thêm một biến trong `.env`, xem [§1.3](#13-cấu-hình-app) |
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
APP_ENV=staging                           # production: APP_ENV=production. staging → noindex + robots chặn toàn bộ
APP_IMAGE=ghcr.io/toanht15/vtn-web:<tag>  # deploy.sh tự ghi; lần đầu để trống cũng được
BACKUP_R2_BUCKET=vtn-web-staging          # production: vtn-web-prod
R2_ACCOUNT_ID=...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
```

Đăng nhập GHCR (image private) **chỉ cần cho deploy tay** kéo một image chưa có trên máy: deploy tự động
truyền `GITHUB_TOKEN` của job sang và xoá ngay khi xong ([§8](#8-deploy-tự-động-từ-github-actions)).
Token: GitHub → Settings → Developer settings → Personal access token (classic), chỉ quyền
`read:packages`. Docker lưu token trong `~/.docker/config.json` của `deploy`.

```bash
docker login ghcr.io -u <github-user> --password-stdin   # dán token, Enter, Ctrl-D
```

Đổi máy (khác IP): sửa bản ghi DNS `A` trên Cloudflare (proxied) sang IP mới, hoặc với Tunnel thì token
cũ vẫn dùng được (Cloudflare chuyển sang connector mới).

> **IP khách cho rate-limit (#130, #216):** `Caddyfile` chỉ tin header `CF-Connecting-IP` khi kết nối đến từ
> dải IP Cloudflare, và ghi IP đó vào `X-Real-IP` cho app. Kết nối khác, kể cả từ IP nội bộ, tính theo IP kết nối.
>
> **Máy dùng Cloudflare Tunnel phải thêm vào `.env`:**
>
> ```
> CADDY_EXTRA_TRUSTED_PROXIES=private_ranges
> ```
>
> cloudflared nối vào Caddy bằng IP nội bộ. Thiếu biến này thì mọi khách bị tính chung một IP: **cả site chung
> một giới hạn 5 Lead/giờ**, giới hạn chat và đăng nhập admin cũng vậy. Máy không dùng Tunnel thì đừng đặt: khách
> tới bằng IP nội bộ sẽ giả được IP. Đổi biến xong chạy `docker compose up -d caddy`. Giá trị sai (vd `true`) làm
> Caddy không khởi động.
>
> DNS trỏ thẳng về máy thì chỉ dùng bản ghi `A`: kết nối IPv6 có thể đi qua docker-proxy và mang IP nội bộ, khi đó
> khách cũng bị tính chung.
>
> Cloudflare đổi dải IP thì sửa cả `trusted_proxies` trong `Caddyfile` lẫn firewall. Kiểm tra: gửi vài
> request từ hai mạng khác nhau rồi xem `docker compose exec db psql -U "$POSTGRES_USER" "$POSTGRES_DB" -c 'table
> rate_limits'` — mỗi khách một `key` riêng; nếu mọi request dồn vào một `key` thì app đang thấy IP của proxy.
> Test tự động cả hai chế độ: [`infra/test/caddy-client-ip.sh`](../../infra/test/caddy-client-ip.sh).

> **SSL mode của Cloudflare:** Caddy hiện chỉ nghe HTTP cổng 80 (xem comment trong `Caddyfile`). Với DNS
> trỏ thẳng IP, phải để SSL mode **Flexible** cho tới khi có cert Origin CA ở Caddy (plan §9 muốn
> Full (strict)). Tunnel thì không có vấn đề này.

### 1.4 Chạy lần đầu

- **Máy mới, DB trống:** làm [§2 Deploy tay](#2-deploy-tay). Site đọc mọi nội dung từ DB (#128, #129):
  DB chỉ có schema thì trang trả 500 (thiếu cài đặt site, banner), smoke test của `deploy.sh` đỏ. **Chỉ với
  staging mới dựng**, lần deploy đầu thêm `--seed` (`infra/deploy.sh --seed <image>`): sau migration nó nạp
  nội dung mẫu từ `lib/data` (`node db/seed.mjs`, ghi đè nội dung trùng slug; từ chối khi
  `APP_ENV=production`). Production nhận DB chép từ staging (plan D6), không seed.
- **Dựng lại sau khi mất máy:** khôi phục DB trước rồi mới deploy — xem [§5.3](#53-khôi-phục-sang-máy-mới).

Kiểm tra lần cuối: `sudo ufw status verbose`, `systemctl list-timers vtn-web-backup.timer`, mở site qua
domain.

---

## 2. Deploy tay

Bình thường deploy tự động khi merge `main` ([§8](#8-deploy-tự-động-từ-github-actions)). Làm tay khi CI
hỏng hoặc cần deploy gấp. Mọi image trên GHCR có tag là commit SHA (`ghcr.io/toanht15/vtn-web:<sha>`),
cộng tag `staging` trỏ vào bản mới nhất của `main`.

```bash
ssh deploy@<IP>
cd /opt/vtn-web
infra/deploy.sh ghcr.io/toanht15/vtn-web:<sha>
```

[`infra/deploy.sh`](../../infra/deploy.sh) làm lần lượt (`--help` để xem đủ):

1. kéo image (bỏ qua nếu đã có trên máy; cần `docker login ghcr.io`, §1.3);
2. backup DB nếu `--backup` hoặc `.env` có `APP_ENV=production`;
3. chạy migration của image **mới** (`docker compose run --rm migrate`);
4. ghi `APP_IMAGE` vào `.env`, `docker compose up -d --no-build --wait`;
5. smoke test qua Caddy: `/api/health`, `/`, `/khoa-hoc`;
6. ghi một dòng vào `deploy-history.log`.

Lỗi ở bước 1–3: dừng, app đang chạy không bị đụng tới. Lỗi ở bước 4–5: **tự quay về image cũ**, chạy lại
smoke test, rồi báo lỗi. Migration không bị hoàn tác (xem [§4](#4-rollback)).

`compose.yaml`, `Caddyfile` hoặc `infra/*.sh` đổi trên repo: chép bản mới vào một thư mục trên máy rồi
truyền `--config`. Script chép chúng vào `/opt/vtn-web` và trả lại bản cũ nếu deploy lỗi.

```bash
# trên máy dev, ở thư mục gốc repo (đúng commit muốn deploy)
tar -czf - compose.yaml Caddyfile infra/*.sh | ssh deploy@<IP> 'rm -rf /opt/vtn-web/.incoming && mkdir -p /opt/vtn-web/.incoming && tar -xzf - -C /opt/vtn-web/.incoming'
ssh deploy@<IP> /opt/vtn-web/.incoming/infra/deploy.sh --app-dir /opt/vtn-web --config /opt/vtn-web/.incoming ghcr.io/toanht15/vtn-web:<sha>
```

`--no-build` (trong script) bắt buộc: `compose.yaml` có khối `build` cho máy dev, trên VPS không có mã
nguồn để build. Chỉ kiểm tra site: `infra/deploy.sh --smoke`.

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

**Một lệnh**, quay về image chạy tốt ngay trước image hiện tại (đọc từ `deploy-history.log`):

```bash
ssh deploy@<IP> /opt/vtn-web/infra/deploy.sh --rollback
```

Về một image cụ thể: `infra/deploy.sh ghcr.io/toanht15/vtn-web:<sha-cũ>`. Cả hai đều chạy smoke test và
tự quay lại nếu bản đích cũng lỗi.

```bash
cd /opt/vtn-web
tail -n 10 deploy-history.log             # <thời điểm> <deploy|rollback|auto-rollback> <ok|failed> <image>
docker images ghcr.io/toanht15/vtn-web    # image còn trên máy (không cần kéo lại)
```

Gọi `--rollback` lần nữa là quay lại bản vừa bỏ (hai image cuối đổi chỗ cho nhau).

Chỉ quay về được image build từ #134 trở đi (có `db/migrate.mjs` cho service `migrate`). Mọi image trên
GHCR đều thoả, vì việc đẩy lên GHCR bắt đầu cùng lúc với #134.

Rollback **chỉ đổi code**, không đổi DB. Migration phải viết kiểu "mở rộng trước, thu hẹp sau" (plan §10)
để image cũ vẫn chạy trên schema mới. Nếu bản lỗi đã làm hỏng dữ liệu: khôi phục DB ([§5](#5-backup-và-khôi-phục))
về bản backup trước lần deploy đó.

Rollback file compose/Caddy: lấy bản ở commit cũ (`git archive <commit> compose.yaml Caddyfile infra`) rồi
deploy với `--config` như §2.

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
| Cài / đổi token Cloudflare Tunnel | Lần đầu: `sudo CLOUDFLARED_TOKEN=<token> bootstrap.sh --firewall tunnel --with-cloudflared`. Đổi token: `sudo cloudflared service uninstall` rồi chạy lại lệnh đó. Public hostname trong dashboard trỏ về `http://localhost:80`. Đặt `CADDY_EXTRA_TRUSTED_PROXIES=private_ranges` trong `.env` ([§1.3](#13-cấu-hình-app)); bỏ Tunnel thì xoá biến này |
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
(Access, SSL mode, Tunnel hostname), điền `.env`, lifecycle rule R2, secret cho deploy tự động (§8).

Đã thử: [`infra/test/run.sh`](../../infra/test/run.sh) dựng một container Ubuntu 24.04 có systemd đóng vai
máy trống, chạy script hai lần, kiểm SSH, firewall (cả cổng Docker publish), backup/khôi phục, và với
`--app-image` thì thử `infra/deploy.sh`: deploy lần đầu kèm `--config`, migration đã chạy, noindex khi
`APP_ENV=staging`, bản smoke lỗi tự quay về, bản migration lỗi không đụng app đang chạy, `--rollback`. Workflow `Infra` chạy nó trên mỗi PR đụng `infra/`. Container không thay được máy
thật ở các điểm: không reboot, không có firewall của nhà cung cấp, không có luật iptables của image Oracle.

---

## 8. Deploy tự động từ GitHub Actions

Workflow [`Docker`](../../.github/workflows/docker.yml) (issue #134, plan §10). Mỗi lần merge vào `main`:

1. job `image` build và chạy thử image amd64 + arm64 (như trên PR);
2. job `publish` đẩy image đa kiến trúc lên GHCR: `ghcr.io/toanht15/vtn-web:<sha>` và `:staging`. Dùng
   `GITHUB_TOKEN` (`packages: write`), không cần secret nào. Lần đẩy đầu tạo package **private** gắn với repo;
3. job `deploy-staging` SSH vào máy staging, chép `compose.yaml`, `Caddyfile`, `infra/*.sh` của commit đó
   vào `/opt/vtn-web/.incoming`, rồi chạy `infra/deploy.sh --config … --ghcr-login … <image>:<sha>`
   (§2). `GITHUB_TOKEN` của job đi qua stdin vào một `DOCKER_CONFIG` tạm và bị xoá ngay khi xong.
   Smoke test lỗi → job đỏ, máy đã tự quay về image cũ.

**Chưa đặt secret `STAGING_SSH_HOST` thì job `deploy-staging` bỏ qua và vẫn xanh**, kèm thông báo "Bỏ qua
deploy staging" trong tóm tắt của lượt chạy. Đặt host mà thiếu secret khác thì job đỏ. Chạy lại tay:
Actions → Docker → Run workflow (nhánh `main`).

### 8.1 Secret và biến cần đặt

GitHub → repo → Settings → Secrets and variables → Actions.

| Loại | Tên | Giá trị | Bắt buộc |
|---|---|---|---|
| Secret | `STAGING_SSH_HOST` | IP hoặc hostname SSH của máy staging (không phải `staging.<domain>` sau Cloudflare proxy) | Có: bật deploy |
| Secret | `STAGING_SSH_KEY` | Khoá **riêng** ed25519 dành riêng cho CI (cả khối `-----BEGIN … END-----`) | Có |
| Secret | `STAGING_SSH_KNOWN_HOSTS` | Dòng khoá host của máy, đã đối chiếu (xem dưới) | Có |
| Biến | `STAGING_SSH_USER` | User SSH, mặc định `deploy` | Không |
| Biến | `STAGING_SSH_PORT` | Cổng SSH, mặc định `22` | Không |
| Biến | `NEXT_PUBLIC_SENTRY_DSN` | DSN Sentry nhúng vào image lúc build (đã có từ #132) | Không |

`GITHUB_TOKEN` có sẵn, không phải đặt. Nếu tổ chức đặt quyền mặc định của workflow là chỉ đọc, các job đã tự
khai báo `packages: write`/`read` nên vẫn chạy.

### 8.2 Các bước người làm (một lần)

1. Dựng máy staging theo §1, `.env` có `APP_ENV=staging`.
2. Tạo khoá cho CI (trên máy dev), nạp khoá công khai vào máy, khoá riêng vào secret:

   ```bash
   ssh-keygen -t ed25519 -N '' -C github-actions-staging -f vtn-staging-ci
   ssh deploy@<IP> 'cat >> ~/.ssh/authorized_keys' < vtn-staging-ci.pub
   gh secret set STAGING_SSH_KEY < vtn-staging-ci && rm vtn-staging-ci   # giữ .pub để thu hồi sau
   ```

3. Lấy khoá host và **đối chiếu** với vân tay in trên máy (console của Oracle/VPS, hoặc
   `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` chạy trên máy), rồi lưu:

   ```bash
   ssh-keyscan -t ed25519 <IP> > known_hosts.staging && ssh-keygen -lf known_hosts.staging
   gh secret set STAGING_SSH_KNOWN_HOSTS < known_hosts.staging
   ```

4. Đặt `gh secret set STAGING_SSH_HOST --body <IP>` (cuối cùng: secret này bật deploy).
5. Actions → Docker → Run workflow trên `main`, xem job `deploy-staging` xanh, `ssh deploy@<IP> tail -n 3
   /opt/vtn-web/deploy-history.log`.
6. Cloudflare: DNS `staging.<domain>` → máy; Access app cho `staging.<domain>` chỉ cho email trong danh sách
   O3; mở `https://staging.<domain>` khi chưa đăng nhập phải ra trang Access. Kiểm noindex sau khi đăng
   nhập: `/robots.txt` là `Disallow: /`, và response của trang có header `x-robots-tag: noindex, nofollow`
   (DevTools → Network). Trên máy: `curl -sI http://127.0.0.1/ | grep -i x-robots-tag`.
   HSTS bật ở Cloudflare (SSL/TLS → Edge Certificates), app không gửi; chỉ bật khi mọi tên miền con đã chạy
   HTTPS ổn định, vì trình duyệt nhớ rất lâu. Header bảo mật khác: [docs/admin.md](../admin.md#header-bảo-mật-224).
7. Staging ổn định: tắt bản demo Vercel (`vtn-ui-demo-site`, plan §10.5).

Thu hồi quyền deploy của CI: xoá dòng `github-actions-staging` trong `/home/deploy/.ssh/authorized_keys`, hoặc
xoá secret `STAGING_SSH_HOST` (job tự bỏ qua).

### 8.3 Production

Chưa làm (tag `v*` → job production có environment protection, plan §10.3). Khi làm: dùng lại
`infra/deploy.sh` (tự backup khi `APP_ENV=production`), secret riêng `PROD_SSH_*` trong environment
`production` có người duyệt.
