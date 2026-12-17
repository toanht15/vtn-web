# Worker nền và bảng outbox (#157)

Việc nền (chép Lead sang Google Sheet; sau này email báo Lead — #170) được ghi vào bảng `outbox` **cùng transaction**
với dữ liệu sinh ra nó. Worker (`lib/db/scripts/worker.ts`; image: `node db/worker.mjs`, service `worker` trong
`compose.yaml`; máy dev: `pnpm worker`) hỏi bảng mỗi `OUTBOX_POLL_SECONDS` (mặc định 5), nhận việc bằng
`FOR UPDATE SKIP LOCKED`, giữ khoá 5 phút. Lỗi → thử lại sau 30 giây, gấp đôi mỗi lần, tối đa 6 giờ; 12 lần (~15 giờ)
vẫn lỗi → `status = 'dead'`. Topic chưa có handler (vd Sheet chưa cấu hình) không bị nhận, nằm chờ.

- Log: `docker compose logs -f worker` (`[outbox] … lần N lỗi …`, `[outbox] … dừng sau …`).
- Xem hàng chờ: `docker compose exec db psql -U "$POSTGRES_USER" "$POSTGRES_DB" -c "select topic, status, attempts, run_at, last_error from outbox where status <> 'done' order by created_at"`
- Chạy lại việc dead sau khi sửa nguyên nhân: với một Lead, bấm **Gửi lại sang Sheet** trên trang Lead ở Trang quản
  trị (#171, có ghi nhật ký); hàng loạt thì chạy SQL:
  `update outbox set status = 'pending', attempts = 0, run_at = now(), last_error = null where status = 'dead';`
- Thêm loại việc mới: một topic + handler (`OutboxHandler`, lib/outbox.ts), `enqueueOutbox(tx, …)` trong transaction ghi dữ liệu, đăng ký handler trong worker. Payload chỉ chứa khoá; `last_error` không được chứa dữ liệu khách.
