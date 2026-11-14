# Cấu hình nhận Lead vào Google Sheet

Mọi form tư vấn gửi Lead tới `POST /api/lead`; route chuyển tiếp sang một **Google Apps Script web app**
ghi thêm một dòng vào sheet Lead (xem [ADR-0007](../adr/0007-lead-to-google-sheet-via-apps-script.md)).

## 1. Tạo sheet và script

1. Tạo Google Sheet, đặt tên tab là `Lead`, dòng 1 là tiêu đề cột:
   `Thời điểm | Họ và tên | Số điện thoại | Ngày sinh | Giới tính | Email | Khoá quan tâm | Nguồn`
2. Trong sheet: **Tiện ích mở rộng → Apps Script**, dán đoạn sau:

```js
function doPost(e) {
  var lead = JSON.parse(e.postData.contents)
  var sheet = SpreadsheetApp.getActive().getSheetByName("Lead")
  sheet.appendRow([
    new Date(lead.receivedAt), lead.name, "'" + lead.phone, lead.birthday || "", lead.gender || "",
    lead.email || "", lead.course || "", lead.source || "",
  ])
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON)
}
```

3. **Triển khai → Triển khai mới → Ứng dụng web**: *Thực thi với tư cách* = tôi, *Ai có quyền truy cập* = Bất kỳ ai.
   Sao chép URL dạng `https://script.google.com/macros/s/…/exec`.

(Dấu `'` trước số điện thoại giữ số 0 ở đầu.)

## 2. Cấu hình site

Đặt biến môi trường **server-only** (không có tiền tố `NEXT_PUBLIC_`):

```
LEAD_SHEET_WEBHOOK_URL=https://script.google.com/macros/s/…/exec
```

Thiếu biến này, `/api/lead` trả `503 not-configured` và form hiện màn **gửi lỗi** — không bao giờ giả thành công.
