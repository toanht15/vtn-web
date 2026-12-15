---
status: accepted
---

# Một Docker image cho mọi môi trường; staging trên VPS free, production trên VPS của owner, Cloudflare đứng phía trước

Khi đưa site lên thật, production sẽ chạy trên VPS do owner (VTN) tự mua. Ý ban đầu là dựng staging trên Cloudflare Workers cho free, nhưng như vậy staging và production khác nhau từ gốc: runtime workerd khác Node, D1 khác Postgres, R2 khác ổ đĩa. Staging chạy ổn vẫn không chứng minh được production sẽ chạy. Ta chốt: **cả site, trang quản trị và database đóng gói thành một `docker compose` duy nhất**, chạy y hệt nhau ở mọi môi trường. **Staging** là một VPS miễn phí (Oracle Cloud Always Free; dự phòng là máy của dev mở ra ngoài qua Cloudflare Tunnel). **Production** là VPS của owner. **Cloudflare (gói free)** không chạy app mà đứng phía trước cả hai môi trường: DNS, SSL, CDN, Access (khoá staging), Turnstile (chống spam Lead) và R2 (kho ảnh upload).

## Considered Options

- **Staging trên Cloudflare Workers, production trên VPS** — staging free hoàn toàn, nhưng phải viết code chạy được trên hai runtime với hai loại DB/storage, và kết quả test trên staging không đại diện cho production.
- **Cả hai trên Cloudflare (Workers Paid ~5 USD/tháng)** — chỉ một runtime, nhưng trái yêu cầu production nằm trên máy của owner.
- **Owner mua VPS ngay, staging chạy chung VPS đó** — không phụ thuộc Oracle, nhưng tốn tiền sớm hơn vài tháng. Giữ làm phương án B nếu không lấy được máy Oracle.

## Consequences

- Không dùng API riêng của Cloudflare Workers (D1, KV, bindings) trong code app. Cloudflare chỉ được truy cập qua giao thức chuẩn: S3 API cho R2, HTTP cho Turnstile verify.
- Owner chỉ cần mua VPS production khoảng 2–3 tuần trước launch. Việc cần làm ngay là chuyển DNS tên miền về Cloudflare.
- Staging trên Oracle Always Free có rủi ro bị thu hồi máy hoặc hết máy trong vùng. Mọi thứ phải dựng lại được bằng script trong repo, và DB staging phải có backup.
- ADR-0003 và ADR-0007 ghi deploy target là "Vercel / Node". Từ nay đích deploy là Node trong container; bản demo trên Vercel sẽ ngừng dùng khi staging mới chạy.
