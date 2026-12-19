# Job Docker linux/arm64: app treo dưới QEMU

Job `Image linux/arm64` của [`docker.yml`](../../.github/workflows/docker.yml) chạy container arm64 dưới QEMU
(giả lập user-mode qua binfmt) trên runner x86. Thỉnh thoảng, ở bước "Smoke test qua Caddy", một request trang
không bao giờ được trả lời.

## Đã biết (19/12/2026, PR #205)

- **Tần suất trên main:** 5/14 lượt từ 17/12. Lần treo luôn rơi vào khoảng 15 request đầu sau khi app vừa lên và
  DB vừa seed: 3 lượt kẹt ở `/khoa-hoc` (request thứ 1–2), lượt `a7ab4d4` kẹt ở request thứ 13
  (`/khoa-hoc/phuong-phap-gia-tri-song-ky-nang-song`).
- **Cả app ngừng trả lời, không riêng một trang.** Ở lượt `a7ab4d4`, trong lúc treo, healthcheck của Caddy gọi
  `/api/health` qua Caddy cũng không được trả lời (499 sau 5 giây, hai lần liền).
- **Main thread của Node không chạy JS.** `NODE_OPTIONS` (`--report-on-signal`, SIGUSR2) có vào app (`env_file: .env`).
  Handler của báo cáo chạy trên main thread: thử với `node:24-alpine`, app rảnh thì báo cáo in ngay, main thread bận
  thì không in. Lượt `a7ab4d4` không có báo cáo nào, vậy main thread đang kẹt. Một lỗi kiểu "await không bao giờ
  xong" (pool DB cạn, query treo) vẫn để vòng lặp sự kiện chạy, và báo cáo vẫn in. Lỗi này không thuộc loại đó.
- **Không tái hiện được ngoài lượt đầu trên main.**
  - Mac arm64 chạy thật, cùng image: 5 vòng × 54 URL, cả khi giới hạn CPU của app còn 8%.
  - PR #205, cũng dưới QEMU: 8 job. Một lượt khởi động lại app giữa các vòng, một lượt tạo lại container (Data
    Cache trống). Tổng 72 lần app khởi động, khoảng 4.000 request, không treo lần nào.
- **amd64 chưa từng treo.**

## Kết luận tạm

Treo là main thread của tiến trình Node (dưới QEMU là tiến trình `qemu-aarch64` trên host) bị kẹt hẳn. Không phải do
trang chậm: mỗi trang chỉ mất 0,3–0,5 giây. Cũng không phải do chờ DB. Không tái hiện được trên arm64 thật, và
không bao giờ xảy ra trên amd64 dù cùng code. Nghi nhiều nhất là lỗi giả lập của QEMU user-mode với tiến trình
nhiều thread (V8 biên dịch JIT song song, futex), chứ không phải lỗi của app. Điều này chưa được chứng minh: còn thiếu
trạng thái thread lúc đang treo.

## Smoke test xử lý thế nào

- Khi một request không trả lời sau 60 giây, smoke gọi `$RUNNER_TEMP/diagnose-hang.sh` ngay lúc đang treo. Script
  chụp:
  - còn trả lời không: `/api/health`, `/robots.txt` qua Caddy và thẳng vào app;
  - `NODE_OPTIONS` của PID 1;
  - từng thread của app trên host, chụp hai lần cách nhau 5 giây (utime/stime, `wchan`, syscall, stack kernel);
  - `docker compose top`;
  - socket trong namespace của app (`ss`);
  - `pg_stat_activity`.
- **arm64:** khởi động lại app rồi thử lại đúng request đó **một lần**. Qua thì job vẫn xanh, kèm warning
  "arm64 QEMU treo". Treo lần thứ hai thì job đỏ.
- **amd64:** treo là đỏ ngay.

Gặp warning đó trên main thì mở log bước smoke để đọc chẩn đoán:

- Thread chính có utime tăng giữa hai lần chụp: main thread đang quay (vòng lặp).
- Thread đứng yên, `wchan` là futex, syscall 202: main thread chờ khoá (deadlock).
- `Recv-Q` của LISTEN `:3000` > 0: có kết nối đang chờ mà app không accept.

## Staging (Oracle ARM, arm64 thật)

Staging không chạy QEMU. Chưa thấy lỗi này trên arm64 thật, nên khả năng nó xảy ra ở staging là thấp. Tuy vậy chưa
thể loại trừ hẳn khi chưa biết thread kẹt ở đâu. Nếu nó xảy ra ở staging:

- `HEALTHCHECK` của image sẽ báo `unhealthy` sau khoảng 90 giây;
- Docker **không** tự khởi động lại container unhealthy (`restart: unless-stopped` chỉ áp dụng khi tiến trình thoát);
- smoke của `infra/deploy.sh` chỉ chạy lúc deploy.

Muốn chắc ăn thì thêm uptime monitor gọi `/api/health`, hoặc một cơ chế tự khởi động lại container unhealthy.
