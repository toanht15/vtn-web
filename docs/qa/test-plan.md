# Kế hoạch kiểm thử hệ thống (System Test) — site VTN + Trang quản trị

> Trạng thái: **đã chốt** (19/12/2026, phỏng vấn với dev). Tài liệu này là gốc cho mọi test case, lượt chạy và báo cáo
> trong `docs/qa/`. Thay đổi phạm vi / tiêu chí phải sửa ở đây trước.

## 1. Mục tiêu

1. **System test độc lập** theo góc nhìn tester: thiết kế test từ **tài liệu** (`CONTEXT.md`, `docs/data-model.md`,
   `docs/admin.md`, `docs/admin-ui.md`, `docs/adr/`, `docs/plan/production-plan.md`), không từ code — để bắt lỗi mà bộ
   unit test (Vitest) và E2E (Playwright) hiện có không bắt: hiển thị, nội dung, responsive, a11y, phân quyền, ca biên,
   liên thông admin ↔ site.
2. Là **cổng ra của GĐ4 (Cứng hoá)** trước khi owner nghiệm thu.
3. Từ bộ test case rút ra **checklist UAT** cho owner — trả lời O14 (production-plan §14).

## 2. Phạm vi

### Trong phạm vi

| Nhóm | Khu chức năng |
|---|---|
| **F1. Site công khai** | Trang chủ; `/khoa-hoc` (dãy danh mục); `/khoa-hoc/[slug]` (gồm khoá Ngừng tuyển, khoá chưa có Đợt đang tuyển); `/blog`, `/blog/[slug]` (Blog Preview Popup, Ưu đãi, News Card, Bài viết liên quan); `/lop-hoc-thuc-te` + chi tiết (Nhật ký lớp học, Cảm nhận học viên); `/lien-he`; `/gioi-thieu` (cố ý không có header/footer chung); Chính sách bảo mật, Điều khoản sử dụng; chuyển hướng 308 khi đổi slug; 404 |
| **F2. Chuyển đổi** | 3 form Lead (Popup "Nhận tư vấn ngay", Form "Gọi lại cho tôi", Form Lớp học thực tế — CONTEXT.md → Lead) + `LeadConsent`; Turnstile; Lead → DB → Google Sheet (outbox) → email báo Tư vấn viên; cảnh báo "Gửi lại trong 24 giờ"; Ô tìm kiếm; Trợ lý tư vấn AI (luồng UI + fallback) |
| **F3. Trang quản trị** | Đăng nhập, mời, quên mật khẩu, khoá tài khoản; phân quyền 2 vai (Quản trị viên / Biên tập viên) × 5 quyền (`content.edit`, `users.manage`, `legal.edit`, `leads.manage`, `audit.view`); Nháp / Xem trước / Xuất bản / Lịch sử trên Khoá học + Đợt, Danh mục, Trường, Bài viết, Lớp học thực tế, Banner, Cài đặt site, Pháp lý; Thư viện ảnh; Lead (trạng thái, xuất CSV); Tổng quan; Nhật ký hoạt động |
| **F4. Liên thông admin ↔ site** | Xuất bản → site đổi đúng mọi chỗ (thẻ, trang chi tiết, Ô tìm kiếm, sitemap, Trợ lý); Gỡ xuống; Ngừng tuyển; đổi slug → 308; ảnh đang dùng không xoá được |
| **NF. Phi chức năng** | Responsive (375 / 768 / 1280 px); đối chiếu thiết kế bản dựng v0.3; WCAG AA (tương phản, bàn phím, focus, alt ảnh, `<h1>` ẩn của Headbanner); SEO cơ bản (title, description, og, canonical, sitemap, robots, JSON-LD); Lighthouse; bảo mật cơ bản (URL admin khi thiếu quyền, gọi Server Action trực tiếp, rate-limit, XSS qua Markdown, upload file độc/giả đuôi) |

### Ngoài phạm vi

- Hạ tầng: deploy, backup/restore, bootstrap VPS (đã có `infra/test`; staging chưa có — #134, #118).
- Load test, pentest chuyên sâu.
- Chất lượng câu trả lời tư vấn của Gemini.
- Tính đúng của **nội dung thật** VTN nhập — thuộc UAT.

## 3. Môi trường

| Hạng mục | Lựa chọn |
|---|---|
| Ứng dụng | **Build production ở local**: `pnpm build && pnpm start` (không dùng `pnpm dev`). Stack Docker + Caddy chỉ dùng cho case cần header thật (`X-Real-IP`, rate-limit, `X-Robots-Tag`) |
| DB | Postgres của compose, **database riêng `vtn_qa`** — không dùng DB dev, không dùng DB E2E dọn mỗi lượt (#200) |
| Email | Mailpit (`http://localhost:8025`) |
| Turnstile | Test key "luôn qua" của Cloudflare; một lượt riêng với key "luôn trượt" để test chặn (`docs/ops/turnstile.md`) |
| Google Sheet | Sheet thử + Apps Script riêng (dev cấp). Không có → chỉ test outbox ở mức job vào hàng đợi / thử lại / dead |
| Gemini | Key dev (dev cấp). Không có → chỉ test luồng fallback |
| Sentry | Tắt |
| Trình duyệt | Chrome (chính, chạy bởi Claude qua trình duyệt trong app); Safari + Firefox theo ma trận cặp ở nhóm NF |
| Thiết bị thật | Case đánh dấu **[Người]**: điện thoại thật iOS/Android, đối chiếu thiết kế bằng mắt |
| Staging (khi có) | Vòng R3: smoke + checklist UAT với Turnstile / Sheet / email thật |

Mỗi lượt chạy ghi **git sha / tag** của build và cấu hình env đã dùng (không ghi giá trị bí mật).

## 4. Vai trò

| Ai | Việc |
|---|---|
| **Claude** (tester) | Thiết kế test case, chạy case "Claude", ghi log + bằng chứng, gom lỗi, viết báo cáo, retest |
| **Dev** (Toàn) | Duyệt test plan / test case / danh sách lỗi trước khi tạo issue; triage (Priority); cấp key Sheet/Gemini thử; chạy hoặc phân công case **[Người]** |
| **Anh Hiệp / người được phân** | Case **[Người]**: đối chiếu thiết kế, thiết bị thật |
| **Owner VTN** | Chạy checklist UAT ở R3, ký nghiệm thu |

## 5. Thiết kế test

### 5.1 Kỹ thuật theo rủi ro

| Khu | Kỹ thuật |
|---|---|
| Validation form Lead, ô nhập admin | Phân vùng tương đương + giá trị biên (SĐT 9/10/11 số, `0…` / `+84…`, khoảng trắng; tên rỗng / 1 ký tự / có dấu / emoji / rất dài) |
| Đợt đang tuyển, Countdown, cảnh báo 24 giờ, hạn link mời | Giá trị biên theo thời gian (T−1, T, T+1; 23h59 / 24h01) |
| Phân quyền | Bảng quyết định: vai × quyền × (menu / gõ URL / gọi Server Action) |
| Lead, Nháp → Xuất bản → Gỡ xuống, Đang tuyển ↔ Ngừng tuyển, Người dùng (mời → hoạt động → khoá) | Chuyển trạng thái — cả chuyển hợp lệ lẫn bị cấm |
| F4 | Truy vết luồng: sửa một trường → kiểm mọi nơi trường đó xuất hiện |
| Responsive × trình duyệt | Ma trận cặp (pairwise) |
| Toàn site | Exploratory theo charter: phiên 60 phút, mục tiêu rõ, ghi session note (6–8 phiên) |

**Lưu ý từ code:** "hôm nay" của Đợt đang tuyển / Countdown lấy theo **đồng hồ máy người xem** (`useToday()`), không
theo server. Bộ test phải có case múi giờ khác (UTC−5, UTC+9 quanh nửa đêm giờ VN) và đồng hồ máy sai.

### 5.2 Ưu tiên

- **P1** — hỏng là mất Lead, lộ dữ liệu cá nhân, hoặc sai quyền. Chạy 100%, phải Pass để ra.
- **P2** — sai nội dung hiển thị, luồng admin chính hỏng.
- **P3** — thẩm mỹ, ca hiếm.

### 5.3 Quan hệ với E2E có sẵn

Case đã có E2E vẫn liệt kê đủ, cột **Tự động** ghi spec (vd `e2e/lead.spec.ts`). Kết quả lấy từ lượt CI xanh **của
đúng commit được test**; riêng case **P1** chạy tay thêm một lần ở R1 (kiểm E2E không chỉ xanh vì mock).

### 5.4 Ước lượng

Ước lượng ban đầu ~250–300; sau thiết kế thực tế là **445 case** (96 P1 / 286 P2 / 63 P3) + 6–8 phiên exploratory — chi tiết `test-cases/README.md`.

## 6. Tài liệu test và cấu trúc thư mục

```
docs/qa/
  test-plan.md              # tài liệu này
  test-data.md              # tài khoản, dữ liệu QA, câu SQL lùi thời gian (chỉ DB local)
  test-cases/
    README.md               # mục lục: số case, bộ smoke R0, câu hỏi mở tổng hợp
    F1-site.md
    F2-chuyen-doi.md
    F3a-quan-tri-tai-khoan.md   # đăng nhập, người dùng, phân quyền, Lead, Tổng quan, Nhật ký hoạt động
    F3b-quan-tri-noi-dung.md    # Nháp / Xuất bản, các màn nhập nội dung, Thư viện ảnh
    F4-lien-thong.md
    NF-phi-chuc-nang.md
  exploratory/
    <ngày>-<charter>.md     # session note
  runs/<ngày>-r<n>/
    log.md                  # kết quả từng case
    defects.md              # lỗi gom trong lượt, chờ duyệt trước khi tạo issue
    summary.md              # báo cáo tổng kết (+ bản Excel xuất cho owner)
qa-evidence/                # ảnh / video / HAR — KHÔNG commit (.gitignore), đặt tên theo ID case
```

Markdown trong repo là **bản gốc**; Excel (checklist UAT, báo cáo tổng kết) là **bản xuất** khi cần gửi owner.

### 6.1 Mẫu test case

ID: `<Nhóm>-<KHU>-<NNN>` — vd `F2-LEAD-007`, `F3-PERM-012`, `NF-A11Y-003`.

| ID | Tiêu đề | Ưu tiên | Kỹ thuật | Tài liệu gốc | Điều kiện đầu | Dữ liệu | Các bước | Kết quả mong đợi | Người/Máy | Tự động |
|---|---|---|---|---|---|---|---|---|---|---|
| F2-LEAD-007 | Gửi lại cùng SĐT trong 24 giờ | P1 | Biên thời gian | CONTEXT.md → Lead | Có Lead SĐT X, `received_at` = now − 23h59 (SQL trong test-data.md) | SĐT X | 1. Mở /lien-he 2. Gửi form SĐT X | Lead mới được tạo, mang cảnh báo "Gửi lại trong 24 giờ"; không có email báo thứ hai | Claude | — |

### 6.2 Mẫu log lượt chạy (`runs/…/log.md`)

| ID | Kết quả | Thời điểm | Trình duyệt / cỡ | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|
| F2-LEAD-007 | Fail | 2026-12-2x 10:14 | Chrome 1280 | `qa-evidence/r1/F2-LEAD-007-1.png` | D-R1-003 | … |

Kết quả: **Pass / Fail / Blocked / N/A** (Blocked và N/A bắt buộc ghi lý do). Mọi case Fail phải có bằng chứng.

## 7. Quản lý lỗi

### 7.1 Mức nghiêm trọng (tester gán) — tách với Priority (dev gán khi triage)

| Severity | Định nghĩa |
|---|---|
| **S1 – Blocker** | Mất Lead, lộ dữ liệu cá nhân, vượt quyền, sập trang |
| **S2 – Major** | Sai nội dung / luồng chính hỏng, có đường vòng |
| **S3 – Minor** | Sai hiển thị, copy, ca hiếm |
| **S4 – Trivial** | Thẩm mỹ, gợi ý |

### 7.2 Quy trình

1. Claude ghi lỗi vào `runs/<lượt>/defects.md` (ID tạm `D-R<n>-NNN`). **S1 báo dev ngay trong chat.**
2. Cuối phiên dev duyệt danh sách → Claude tạo GitHub issue: nhãn `bug` + `needs-triage` + `qa` + `S1`…`S4`;
   tiêu đề `[<ID case>] <hành vi sai>`.
3. Thân issue: môi trường + git sha + trình duyệt + cỡ màn hình; bước tái hiện tối thiểu, đánh số; thực tế vs mong
   đợi (trích tài liệu gốc); bằng chứng (ảnh / video / console / network); tần suất (luôn luôn / x trên 10).
4. Triage → `ready-for-agent` / `ready-for-human` / `wontfix` → PR `Fixes #…`.
5. **Retest** ở lượt kế: chạy lại case đó + case liên quan, rồi mới đóng. Tái hiện lại → mở lại, ghi "Reopened".

## 8. Các vòng và tiêu chí vào / ra

Test trên **mốc cố định**: tag `qa-r1`, `qa-r2`… trên commit được test, không test trên `main` đang chạy.

| Vòng | Nội dung | Vào | Ra |
|---|---|---|---|
| **R0 – Smoke** (~1 giờ) | 15–20 case P1 trọng yếu: trang mở, gửi Lead, đăng nhập admin, xuất bản một mục | CI xanh trên commit đã tag; `vtn_qa` migrate + seed; dev đã duyệt bộ test case | Smoke Pass hết — không thì trả build, không vào R1 |
| **R1 – Full** | Toàn bộ case + exploratory | R0 Pass | 100% case đã chạy (mỗi case có kết quả) |
| **R2 – Retest + Regression** | Case Fail đã sửa + regression P1 + khu bị PR sửa lỗi đụng tới | Bản sửa lỗi S1/S2 của R1 đã merge | Tiêu chí ra toàn đợt (dưới) |
| **R3 – Staging** | Smoke trên staging với dịch vụ thật → owner chạy checklist UAT | Đạt tiêu chí ra R2; staging đã dựng | Owner ký nghiệm thu |

### Tiêu chí ra toàn đợt (cổng trước UAT)

- P1 **100% Pass**; P2 **≥ 95% Pass**, phần còn lại có quyết định hoãn ghi rõ.
- **0 lỗi S1/S2 còn mở**; mọi S3/S4 còn mở đều có quyết định (sau launch / `wontfix`).
- Lighthouse mobile trên Trang chủ, `/khoa-hoc/[slug]`, `/blog/[slug]`: Accessibility ≥ 95, SEO ≥ 95,
  Best Practices ≥ 90; Performance ≥ 80 ở local là tham khảo — ngưỡng thật chốt lại khi đo trên staging (có Cloudflare).
- Không cặp màu nào dưới AA; không lỗi console trên trang công khai.
- `summary.md` (+ Excel) đã có và dev đã duyệt.

### Tạm dừng / tiếp tục

Lỗi S1 chặn > 30% case của một nhóm → dừng nhóm đó, chạy nhóm khác; có bản sửa thì tiếp tục.

## 9. Dữ liệu test

- **Nền:** `vtn_qa` migrate + seed từ `lib/data`, **làm lại trước mỗi vòng**.
- **Dữ liệu QA thêm** mang tiền tố `qa` (slug `qa-…`, mã đợt `QA…`, Lead họ tên chứa `QA`, ảnh `qa-…`) — tách khỏi
  quy ước `e2e` của `e2e/reset-data.ts` để hai bên không dọn nhầm dữ liệu của nhau.
- **Tài khoản:** `qa-admin@vtn.test` (Quản trị viên), `qa-editor@vtn.test` (Biên tập viên), `qa-locked@vtn.test`
  (đã khoá), `qa-invited@vtn.test` (đã mời, chưa đặt mật khẩu). Mật khẩu ghi trong `test-data.md`, chỉ cho DB local.
- **Dữ liệu theo ngày** tính tương đối với ngày chạy T: đợt khai giảng T−1, T, T+1, T+30; khoá 0 / 1 / nhiều đợt; khoá
  Ngừng tuyển. Tạo **qua Trang quản trị** (đồng thời là một lần test F3).
- **Lùi thời gian** (24 giờ, hạn link mời): sửa `created_at` / `received_at` trong `vtn_qa` bằng SQL; câu SQL ghi ở
  cột "Điều kiện đầu" của case và trong `test-data.md`.
- **SĐT** dải `0900 000 xxx`, **email** `@vtn.test`. Không bao giờ dùng dữ liệu cá nhân thật.

## 10. Lịch dự kiến

| Bước | Bàn giao | Ước lượng |
|---|---|---|
| Thiết kế | `test-data.md` + 6 file test case + README → dev duyệt | xong 19/12/2026, chờ duyệt |
| Chuẩn bị | `vtn_qa`, tài khoản QA, tag `qa-r1` | 0,5 ngày |
| R0 | log smoke | 0,5 ngày |
| R1 | log + defects + exploratory notes + summary (~159 case chạy tay + 96 P1 chạy lại tay) | 6–8 ngày |
| Sửa lỗi | (dev / agent) | tuỳ số lỗi |
| R2 | log retest + regression + summary cuối + Excel | 1–2 ngày |
| Checklist UAT | `uat-checklist.md` + Excel cho owner | 0,5 ngày |
| R3 | khi staging có (#134) | 1 ngày + thời gian owner |

## 11. Rủi ro của đợt test

| Rủi ro | Giảm thiểu |
|---|---|
| Code vẫn đang đổi (#154) → kết quả lỗi thời | Test trên tag cố định; R2 chạy regression trên tag mới |
| Không có key Sheet / Gemini thử | Hạ case liên quan xuống mức outbox / fallback, ghi N/A có lý do, dồn sang R3 |
| Local khác staging (không Cloudflare, không TLS) | Case phụ thuộc hạ tầng (IP, cache, header) gắn nhãn R3 |
| Tester là AI: dễ bỏ qua sai lệch thị giác tinh | Case đối chiếu thiết kế đánh dấu **[Người]** |
| Staging chưa có → UAT trễ | R0–R2 không phụ thuộc staging; R3 tách riêng |
