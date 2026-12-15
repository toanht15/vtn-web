# Cấu hình nhận Lead vào Google Sheet

Mọi form tư vấn gửi Lead tới `POST /api/lead`; route chuyển tiếp sang một **Google Apps Script web app**
ghi thêm một dòng vào sheet Lead (xem [ADR-0007](../adr/0007-lead-to-google-sheet-via-apps-script.md)).

Web app phải mở cho "Bất kỳ ai" thì site mới gọi được, nên ai biết URL cũng gửi thẳng được. Vì vậy site
gửi kèm một **secret dùng chung** và script từ chối mọi request sai secret (báo cáo review 15/12, P0-3).
Script cũng tự bọc giá trị chống chèn công thức, dù site đã bọc một lần (P0-2): phòng thủ hai lớp.

## 1. Tạo sheet và script

1. Tạo Google Sheet, đặt tên tab là `Lead`, dòng 1 là tiêu đề cột:
   `Thời điểm | Họ và tên | Số điện thoại | Ngày sinh | Giới tính | Email | Khoá quan tâm | Nguồn`
2. Sinh secret (chuỗi ngẫu nhiên dài, chỉ dùng cho việc này), ví dụ: `openssl rand -hex 32`.
3. Trong sheet: **Tiện ích mở rộng → Apps Script**. Vào **Cài đặt dự án (⚙) → Thuộc tính tập lệnh →
   Thêm thuộc tính tập lệnh**: tên `LEAD_SHEET_SECRET`, giá trị là secret vừa sinh. Không dán secret vào code.
4. Quay lại **Trình chỉnh sửa**, dán đoạn sau (thay toàn bộ code cũ):

```js
// Nhận Lead từ /api/lead của site Việt Tinh Nguyên — docs/ops/lead-google-sheet.md.
function doPost(e) {
  var lead = parseLead(e)
  var secret = PropertiesService.getScriptProperties().getProperty("LEAD_SHEET_SECRET")
  // Thiếu thuộc tính secret, sai secret hoặc body hỏng → không ghi gì.
  if (!lead || !secret || typeof lead.secret !== "string" || !sameSecret(lead.secret, secret)) return json({ ok: false })

  var receivedAt = new Date(lead.receivedAt)
  if (isNaN(receivedAt.getTime())) receivedAt = new Date() // thiếu hoặc sai thời điểm → lấy giờ script nhận

  var sheet = SpreadsheetApp.getActive().getSheetByName("Lead")
  sheet.appendRow([
    receivedAt, cell(lead.name), "'" + cell(lead.phone), cell(lead.birthday), cell(lead.gender),
    cell(lead.email), cell(lead.course), cell(lead.source),
  ])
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

Đặt hai biến môi trường **server-only** (không có tiền tố `NEXT_PUBLIC_`):

```
LEAD_SHEET_WEBHOOK_URL=https://script.google.com/macros/s/…/exec
LEAD_SHEET_SECRET=<cùng giá trị với thuộc tính LEAD_SHEET_SECRET của script>
```

Thiếu một trong hai biến, `/api/lead` trả `503 not-configured` và form hiện màn **gửi lỗi** — không bao giờ
giả thành công. Sai secret thì script trả `{ ok: false }`, route trả `502 upstream`, form cũng hiện màn gửi lỗi.

## 3. Nâng cấp sheet đang chạy (script cũ chưa kiểm tra secret)

Làm theo đúng thứ tự để không mất Lead:

1. Sinh secret, đặt `LEAD_SHEET_SECRET` cho site và deploy site. Script cũ bỏ qua trường `secret`, nên vẫn ghi bình thường.
2. Thêm thuộc tính tập lệnh `LEAD_SHEET_SECRET` (bước 1.3) với cùng giá trị.
3. Dán script mới (bước 1.4), rồi **Triển khai → Quản lý các bản triển khai → ✎ Chỉnh sửa → Phiên bản: Phiên bản mới
   → Triển khai**. Sửa bản triển khai cũ thì URL giữ nguyên; "Triển khai mới" sẽ ra URL khác.
4. Kiểm tra: gửi một Lead thử từ form → có dòng mới. Gọi thẳng URL script không kèm secret phải nhận `{"ok":false}`
   và không có dòng mới:

   ```
   curl -sL -H 'Content-Type: text/plain' -d '{"name":"Thử","phone":"0900000000"}' "$LEAD_SHEET_WEBHOOK_URL"
   ```

Đổi secret (khi nghi bị lộ): sinh giá trị mới, sửa thuộc tính tập lệnh rồi sửa env site và deploy lại. Giữa hai bước
form hiện màn gửi lỗi, nên làm lúc vắng khách.

## 4. Ô bẫy bot

Ba form thu Lead có một ô ẩn tên `website` (`components/site/lead-honeypot.tsx`): khách thật không thấy, không Tab tới,
screen reader không đọc. Request có ô này khác rỗng được trả `200 { ok: true }` nhưng **không** gửi sang Sheet, và server
ghi một dòng cảnh báo `[lead] Bỏ qua request có ô bẫy bot…` (không kèm dữ liệu khách). Nếu khách báo đã gửi mà Sheet
không có dòng, xem log có dòng cảnh báo này không.
