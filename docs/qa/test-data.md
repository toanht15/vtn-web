# Dữ liệu test — đợt System Test (docs/qa/test-plan.md §9)

> Chỉ dùng cho database **`vtn_qa`** trên máy local. Mật khẩu dưới đây là giá trị test, không dùng ở staging /
> production và không dùng lại cho dịch vụ nào khác.

## 1. Dựng `vtn_qa` (làm lại trước mỗi vòng R0 / R1 / R2)

```bash
docker compose -f compose.yaml -f compose.dev.yaml up -d db mailpit
```

```bash
docker compose exec db psql -U "$POSTGRES_USER" -d postgres -c 'DROP DATABASE IF EXISTS vtn_qa' -c 'CREATE DATABASE vtn_qa'
```

```bash
DATABASE_URL=postgres://<user>:<pass>@127.0.0.1:5432/vtn_qa pnpm db:migrate && DATABASE_URL=postgres://<user>:<pass>@127.0.0.1:5432/vtn_qa pnpm db:seed
```

```bash
git checkout qa-r1 && pnpm build && DATABASE_URL=postgres://<user>:<pass>@127.0.0.1:5432/vtn_qa PORT=3200 pnpm start
```

Env của lượt chạy (ghi vào đầu `runs/<lượt>/log.md`, không ghi giá trị bí mật): `APP_ENV`, có/không
`GEMINI_API_KEY`, `LEAD_SHEET_WEBHOOK_URL`, cặp Turnstile đang dùng (luôn qua / luôn trượt), `SMTP_*` → Mailpit,
`BETTER_AUTH_URL=http://localhost:3200`. Worker outbox chạy song song: `DATABASE_URL=… pnpm worker`.

Cổng **3200** để không đụng `pnpm dev` (3000) và E2E (3100).

## 2. Tài khoản

| Email | Vai trò | Trạng thái | Mật khẩu | Cách tạo |
|---|---|---|---|---|
| `qa-admin@vtn.test` | Quản trị viên | Hoạt động | `QaAdmin#2026-vtn` | `ADMIN_PASSWORD=<mật khẩu> pnpm admin:create --email qa-admin@vtn.test --name "QA Quản trị"` (env của `vtn_qa`; không có TTY thì script đòi `ADMIN_PASSWORD`) |
| `qa-editor@vtn.test` | Biên tập viên | Hoạt động | `QaEditor#2026-vtn` | qa-admin mời ở `/admin/nguoi-dung` → đặt mật khẩu qua Mailpit |
| `qa-locked@vtn.test` | Biên tập viên | Đã khoá | `QaLocked#2026-vtn` | Mời + đặt mật khẩu như trên, rồi qa-admin bấm Khoá |
| `qa-invited@vtn.test` | Biên tập viên | Đã mời, chưa đặt mật khẩu | — | qa-admin mời, **không** mở link |

Thời hạn link (code: `lib/admin/emails.ts`): lời mời **7 ngày**, đặt lại mật khẩu **1 giờ**.

## 3. Quy ước dữ liệu QA

| Loại | Quy ước | Ví dụ |
|---|---|---|
| Khoá học / bài viết / nhật ký / danh mục / trường | slug bắt đầu `qa-` | `qa-khoa-dang-tuyen` |
| Hashtag | bắt đầu `qatag` (chỉ nhận `a-z0-9`) | `qatag1` |
| Đợt | mã bắt đầu `QA` | `QA01` |
| Lead | họ tên chứa `QA` | `QA Nguyễn Văn A` |
| Ảnh upload | tên file bắt đầu `qa-` | `qa-anh-ngang-1600.jpg` |
| SĐT | dải `09000xxxxx`, mỗi nhóm một dải riêng để luật 24 giờ của nhóm này không ảnh hưởng nhóm khác: F2 `0900000101`–`0900000799`, F3 `0900000801`–`0900000899`, NF `0900000901`–`0900000999`, F4 `0900001301`–`0900001399` | `0900000101` |
| Email khách | `@vtn.test` | `khach-qa-01@vtn.test` |

Không dùng tiền tố `e2e` — `e2e/reset-data.ts` sẽ xoá.

## 4. Bộ dữ liệu theo ngày (T = ngày chạy test, giờ VN)

Tạo **qua Trang quản trị** bằng `qa-admin` ở bước Chuẩn bị (ghi kết quả như một lượt test F3):

| Slug khoá | Danh mục | Đợt | Mục đích |
|---|---|---|---|
| `qa-khoa-nhieu-dot` | Văn thư lưu trữ, không phải khoá đại diện; các đợt không nhập hạn đăng ký | `QA01` khai giảng T−1, `QA02` T, `QA03` T+1, `QA04` T+30 | Đợt đang tuyển là đợt gần nhất ở tương lai; biên T−1 / T / T+1 |
| `qa-khoa-mot-dot` | Tin học (`tin-hoc`, seed chưa có khoá), **là khoá đại diện** | `QA11` khai giảng T+10, hạn đăng ký T+2 | Countdown hiện / hết hạn |
| `qa-khoa-khong-dot` | Văn thư lưu trữ | (không có đợt) | Khoá đang mở nhưng không có số đợt |
| `qa-khoa-dot-da-qua` | Văn thư lưu trữ | `QA21` khai giảng T−60 | Không còn đợt tương lai → không hiện số đợt |
| `qa-khoa-ngung-tuyen` | Văn thư lưu trữ | `QA31` T+15 | Đặt Ngừng tuyển sau khi gắn 1 Nhật ký + 1 Cảm nhận |

| `qa-khoa-dai-dien` | `qa-danh-muc` (nhãn `QA Danh mục`, chỉ có khoá này) | `QA51` T+20 | Khoá đại diện duy nhất của danh mục (F4-COURSE) |
| `qa-khoa-moi-f4` | — | — | Tạo mới ngay trong case F4-COURSE-008 |

Danh mục **CDNN Giáo viên** (`cdnn-giao-vien`) giữ nguyên không có khoá nào (trạng thái trống).

Bài viết:
- `qa-bai-thuong`: chuyên mục Cộng đồng, Ngày đăng = T, hashtag `qatag1`, `qatag2`. Hashtag chỉ nhận `a-z0-9` (`lib/db/blog-entity.ts`), nên không dùng gạch nối.
- `qa-bai-uu-dai`: chuyên mục Ưu đãi, bật Ưu đãi hot, Ngày đăng = T, không hashtag.
- `qa-bai-go-xuong`: chuyên mục Tin tức, Xuất bản rồi Gỡ xuống.

Nhật ký: `qa-nhat-ky-1`, loại Khai giảng, ngày T−1, khoá `qa-khoa-nhieu-dot`, đợt `QA01`, 3 ảnh.

## 5. Tệp mẫu cho Thư viện ảnh

Đặt ở `qa-evidence/fixtures/` (không commit):

| Tệp | Mục đích |
|---|---|
| `qa-anh-ngang-1600.jpg` | Ảnh hợp lệ thường |
| `qa-anh-doc-1080x1920.png` | Ảnh dọc, banner điện thoại |
| `qa-anh-nho-50.png` | Ảnh nhỏ: chỉ cảnh báo "Nhỏ hơn cỡ cần", không bị chặn |
| `qa-anh-lon-25mb.jpg` | Vượt giới hạn body 11 MB của server (câu báo chung) |
| `qa-anh-10-5mb.jpg`, `qa-anh-9-9mb.jpg` | Biên giới hạn 10 MB của Thư viện ảnh (F3-MEDIA-004) |
| `qa-anh-8000x5001.png` | Trên 40 triệu điểm ảnh (F3-MEDIA-005) |
| `qa-anh-gps.jpg` | JPG có GPS + Orientation xoay 90° (F3-MEDIA-007) |
| `qa-gia-anh.jpg` | Tệp văn bản đổi đuôi `.jpg` |
| `qa-anh.svg` | SVG có `<script>` |
| `qa-ten-tieng-viet có dấu & ký tự.webp` | Tên tệp lạ |
| `qa-anh-tam-f4.jpg` | Ảnh tạm thay ảnh khoá (F4-MEDIA) |
| `qa-anh-ngang-1920x720.jpg`, `qa-anh-5x1-1920x384.jpg` | Headbanner / Banner nghề nghiệp máy tính (F4-BANNER) |
| `qa-anh-vuong-1200.jpg`, `qa-anh-vuong-1080.jpg` | Ảnh vuông: ảnh khoá, Headbanner điện thoại (F4) |

## 6. SQL lùi thời gian (chạy trên `vtn_qa`)

```sql
-- Lead gửi lại: đặt Lead QA gần nhất của SĐT về trước N phút (vd 1439 = 23h59, 1441 = 24h01)
UPDATE leads SET received_at = now() - interval '1439 minutes'
WHERE id = (SELECT id FROM leads WHERE phone = '0900000001' ORDER BY received_at DESC LIMIT 1);
```

```sql
-- Link mời hết hạn (7 ngày) / link đặt lại mật khẩu hết hạn (1 giờ)
UPDATE verifications SET expires_at = now() - interval '1 minute'
WHERE value = (SELECT id::text FROM users WHERE email = 'qa-invited@vtn.test');
```

```sql
-- Việc outbox: xem trạng thái / ép chạy lại ngay
SELECT topic, status, attempts, last_error, run_at FROM outbox ORDER BY created_at DESC LIMIT 10;
UPDATE outbox SET run_at = now() WHERE status = 'pending';
```

```sql
-- Xoá bộ đếm rate-limit giữa các case
DELETE FROM rate_limits;
```

Mỗi case dùng SQL phải chép đúng câu SQL vào cột **Điều kiện đầu**.

## 7. Trạng thái Lead (code: `lib/lead-status.ts`)

Mới → Đã liên hệ → Đã đăng ký / Không liên lạc được / Không quan tâm.
