---
status: accepted
---

# Site render theo từng request, dữ liệu DB cache theo tag

Từ #128 site đọc nội dung từ Postgres. Plan §8 mục 1 muốn "trang render tĩnh + cache theo tag". Nhưng trang tĩnh (prerender hoặc ISR) được tạo lúc `next build`, mà lúc đó **không có DB**: Docker builder không kết nối được DB nào, và một image phải chạy được cho cả staging lẫn production (ADR-0008), nên không thể đóng nội dung của một DB vào image. Ta chốt: **mọi trang render theo request** (`dynamic = "force-dynamic"` ở `app/layout.tsx`), còn **dữ liệu đọc từ DB thì cache theo tag** trong Data Cache của Next (`unstable_cache` trong `lib/content.ts`, tag ở `lib/content-tags.ts`). Xuất bản gọi `revalidateTag` đúng tag của phần đã đổi.

Layout đọc DB (chỉ mục Ô tìm kiếm có tên khoá), nên trang nào cũng phụ thuộc DB. Vì vậy cờ đặt ở layout, không đặt từng trang.

## Considered Options

- **ISR, prerender lúc build** — phải có DB khi build. Docker builder không có, và nội dung đóng vào image sẽ là nội dung của một DB cụ thể. Bị loại.
- **Build xong mới prerender (`--experimental-build-mode`)** — API thử nghiệm của Next, chưa ổn định để dựa vào.
- **Cache Components (`cacheComponents: true`, `"use cache"` + `cacheTag`)** — hướng Next 16 khuyên dùng, cho phép phần tĩnh của trang được prerender và phần dữ liệu cache theo tag. Nhưng nó đổi cách render của toàn app (mọi chỗ đọc dữ liệu phải nằm trong `"use cache"` hoặc `<Suspense>`, route segment config cũ không còn dùng được). Để dành cho một PR riêng, khi #129 đã chuyển hết nội dung.
- **Đọc DB mỗi request, không cache** — đơn giản nhất nhưng mọi lượt xem đều query DB, và DB chập chờn là site lỗi ngay.

## Consequences

- `next build` không cần DB; CI và Docker build giữ nguyên.
- HTML có `Cache-Control: no-store`, Cloudflare không cache HTML. Với lượng truy cập của site tuyển sinh này, render React mỗi request là chấp nhận được; tài nguyên tĩnh (`/_next/static`, ảnh) vẫn cache như cũ.
- Phần lớn request không chạm DB. Dữ liệu chỉ được đọc lại khi tag bị revalidate, hoặc quá `CONTENT_REVALIDATE_SECONDS` (lưới an toàn khi chưa có Trang quản trị gọi `revalidateTag`).
- DB sập mà cache còn: site vẫn chạy bằng bản đang có. Container vừa khởi động mà DB sập: trang trả 500. Smoke test của `infra/deploy.sh` (`/`, `/khoa-hoc`) phát hiện được và tự quay về image cũ.
- Data Cache nằm trên đĩa của container (`.next/cache`), chỉ đúng khi chạy **một** instance app (ADR-0008). Chạy nhiều instance thì phải có cache handler dùng chung.
- Trang quản trị phải gọi `revalidateTag(tag, "max")` (hoặc `updateTag` trong Server Action) sau mỗi lần Xuất bản. Thêm loại nội dung mới đọc từ DB thì thêm tag vào `CONTENT_TAGS`.
- `updateTag` trong Server Action: Next hết hạn tag trước khi trả kết quả action, nên request đầu tiên của site sau Xuất bản đã thấy bản mới (#196, có E2E). Giới hạn: một request đang đọc DB đúng lúc commit có thể ghi bản cũ vào cache sau khi tag hết hạn (Next đóng dấu thời gian lúc ghi); bản đó sống tối đa `CONTENT_REVALIDATE_SECONDS`. Chi tiết: `docs/admin.md` → Màn nhập liệu: Nháp / Xuất bản → Luồng.
