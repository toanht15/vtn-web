# Cấu hình chép Lead sang Google Sheet

Mọi form tư vấn gửi Lead tới `POST /api/lead`. Route **ghi Lead vào Postgres** (bảng `leads`) cùng một việc
"chép sang Sheet" trong bảng `outbox`, rồi trả thành công cho khách ngay ([ADR-0010](../adr/0010-lead-stored-in-db-sheet-as-copy.md)).
**Worker nền** (service `worker` trong `compose.yaml`, máy dev: `pnpm worker`) đọc `outbox` và gửi Lead sang một
**Google Apps Script web app** ghi thêm một dòng vào sheet Lead ([ADR-0007](../adr/0007-lead-to-google-sheet-via-apps-script.md)).
Apps Script lỗi, hết quota, sai secret hay chưa cấu hình: Lead vẫn nằm trong DB, worker thử lại có backoff.
Vận hành worker và hàng chờ: [outbox.md](outbox.md).

Web app phải mở cho "Bất kỳ ai" thì worker mới gọi được, nên ai biết URL cũng gửi thẳng được. Vì vậy worker
gửi kèm một **secret dùng chung** và script từ chối mọi request sai secret (báo cáo review 15/12, P0-3).
Script cũng tự bọc giá trị chống chèn công thức, dù site đã bọc một lần (P0-2): phòng thủ hai lớp.

Worker có thể gửi cùng một Lead hai lần (script đã ghi nhưng phản hồi bị mất giữa đường → worker thử lại).
Vì vậy mỗi Lead mang **mã Lead** (id trong DB, cột cuối "Mã Lead") và script bỏ qua Lead đã có dòng: không ghi trùng.

## 1. Tạo sheet và script

1. Tạo Google Sheet, đặt tên tab là `Lead`, dòng 1 là tiêu đề cột:
   `Thời điểm | Họ và tên | Số điện thoại | Ngày sinh | Giới tính | Email | Khoá quan tâm | Nguồn | Mã Lead`
2. Sinh secret (chuỗi ngẫu nhiên dài, chỉ dùng cho việc này), ví dụ: `openssl rand -hex 32`.
3. Trong sheet: **Tiện ích mở rộng → Apps Script**. Vào **Cài đặt dự án (⚙) → Thuộc tính tập lệnh →
   Thêm thuộc tính tập lệnh**: tên `LEAD_SHEET_SECRET`, giá trị là secret vừa sinh. Không dán secret vào code.
4. Quay lại **Trình chỉnh sửa**, dán đoạn sau (thay toàn bộ code cũ):

```js
// Nhận Lead từ worker nền của site Việt Tinh Nguyên — docs/ops/lead-google-sheet.md.
function doPost(e) {
  var lead = parseLead(e)
  var secret = PropertiesService.getScriptProperties().getProperty("LEAD_SHEET_SECRET")
  // Thiếu thuộc tính secret, sai secret hoặc body hỏng → không ghi gì.
  if (!lead || !secret || typeof lead.secret !== "string" || !sameSecret(lead.secret, secret)) return json({ ok: false })

  var receivedAt = new Date(lead.receivedAt)
  if (isNaN(receivedAt.getTime())) receivedAt = new Date() // thiếu hoặc sai thời điểm → lấy giờ script nhận
  var id = cell(lead.id)

  // Khoá script: hai request cùng một Lead tới cùng lúc không cùng thấy "chưa có dòng".
  var lock = LockService.getScriptLock()
  lock.waitLock(20000)
  try {
    var sheet = SpreadsheetApp.getActive().getSheetByName("Lead")
    // Lead đã có dòng (worker gửi lại vì lần trước mất phản hồi) → báo đã ghi, không ghi trùng.
    if (id && sheet.getRange("I:I").createTextFinder(id).matchEntireCell(true).findNext()) return json({ ok: true })
    sheet.appendRow([
      receivedAt, cell(lead.name), "'" + cell(lead.phone), cell(lead.birthday), cell(lead.gender),
      cell(lead.email), cell(lead.course), cell(lead.source), id,
    ])
  } finally {
    lock.releaseLock()
  }
  return json({ ok: true })
}

function parseLead(e) {
  try {
    var lead = JSON.parse(e.postData.contents)
    return lead && typeof lead === "object" ? lead : null
  } catch (error) {
    return null
  }
}

// Chống chèn công thức: giá trị bắt đầu bằng = + - @ tab hoặc CR bị Sheet hiểu là công thức,
// nên thêm ' ở đầu để Sheet coi là chữ. Giá trị site đã bọc (bắt đầu bằng ') giữ nguyên.
function cell(value) {
  var text = value === undefined || value === null ? "" : String(value)
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text
}

// So sánh secret mà không dừng sớm ở ký tự sai đầu tiên.
function sameSecret(given, expected) {
  if (given.length !== expected.length) return false
  var diff = 0
  for (var i = 0; i < expected.length; i++) diff |= given.charCodeAt(i) ^ expected.charCodeAt(i)
  return diff === 0
}

function json(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON)
}
```

5. **Triển khai → Triển khai mới → Ứng dụng web**: *Thực thi với tư cách* = tôi, *Ai có quyền truy cập* = Bất kỳ ai.
   Sao chép URL dạng `https://script.google.com/macros/s/…/exec`.

(Dấu `'` trước số điện thoại giữ số 0 ở đầu. `lib/lead-apps-script.test.ts` chạy đúng đoạn script trên
với Sheet giả: sửa script ở đây thì chạy lại `pnpm test`.)

## 2. Cấu hình site

Đặt hai biến môi trường **server-only** (không có tiền tố `NEXT_PUBLIC_`) trong `.env`. Worker đọc chúng
(service `worker` nhận cả `.env` như app):

```
LEAD_SHEET_WEBHOOK_URL=https://script.google.com/macros/s/…/exec
LEAD_SHEET_SECRET=<cùng giá trị với thuộc tính LEAD_SHEET_SECRET của script>
```

Đổi biến xong thì khởi động lại worker: `docker compose up -d worker` (compose tạo lại container khi `.env` đổi).

- **Thiếu một trong hai biến**: form vẫn gửi thành công, Lead nằm trong DB. Worker in cảnh báo
  `[worker] Chưa cấu hình LEAD_SHEET_WEBHOOK_URL / LEAD_SHEET_SECRET` lúc khởi động và không nhận việc chép;
  việc nằm chờ trong `outbox` và được chép hết khi cấu hình xong.
- **Sai secret / script lỗi / mất mạng**: worker ghi `[outbox] lead.sheet …: lần N lỗi, thử lại lúc …` và thử lại
  có backoff (30 giây, gấp đôi mỗi lần, tối đa 6 giờ; 12 lần ≈ 15 giờ). Hết lượt thử thì việc chuyển sang `dead`:
  xem và chạy lại theo [outbox.md](outbox.md).

## 3. Nâng cấp sheet đang chạy

Từ bản có worker nền (#157), site gửi thêm trường `id` (mã Lead). Script cũ bỏ qua trường lạ nên vẫn ghi được,
chỉ là không chống ghi trùng. Làm theo đúng thứ tự để không mất Lead:

1. Thêm tiêu đề `Mã Lead` vào ô **I1** của tab `Lead` (cột ngay sau "Nguồn").
2. Nếu script chưa kiểm tra secret: sinh secret, đặt `LEAD_SHEET_SECRET` cho site rồi deploy site (script cũ bỏ
   qua trường `secret`), sau đó thêm thuộc tính tập lệnh `LEAD_SHEET_SECRET` (bước 1.3) với cùng giá trị.
3. Dán script mới (bước 1.4), rồi **Triển khai → Quản lý các bản triển khai → ✎ Chỉnh sửa → Phiên bản: Phiên bản mới
   → Triển khai**. Sửa bản triển khai cũ thì URL giữ nguyên; "Triển khai mới" sẽ ra URL khác.
4. Kiểm tra: gửi một Lead thử từ form → vài giây sau có dòng mới, cột I có mã Lead. Gọi thẳng URL script không kèm
   secret phải nhận `{"ok":false}` và không có dòng mới:

   ```
   curl -sL -H 'Content-Type: text/plain' -d '{"name":"Thử","phone":"0900000000"}' "$LEAD_SHEET_WEBHOOK_URL"
   ```

Đổi secret (khi nghi bị lộ): sinh giá trị mới, sửa thuộc tính tập lệnh rồi sửa `.env` và khởi động lại worker.
Giữa hai bước worker gặp lỗi sai secret và tự thử lại; không mất Lead, khách không thấy gì.

## 4. Ô bẫy bot

Ba form thu Lead có một ô ẩn tên `website` (`components/site/lead-honeypot.tsx`): khách thật không thấy, không Tab tới,
screen reader không đọc. Request có ô này khác rỗng được trả `200 { ok: true }` nhưng **không** ghi vào DB (nên cũng không chép sang Sheet), và server
ghi một dòng cảnh báo `[lead] Bỏ qua request có ô bẫy bot…` (không kèm dữ liệu khách). Nếu khách báo đã gửi mà Sheet
không có dòng, xem bảng `leads` trước (worker có thể chưa chép, xem [outbox.md](outbox.md)), rồi xem log có dòng
cảnh báo này không.
