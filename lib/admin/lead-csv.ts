import { leadStatusLabel } from "@/lib/lead-status"

import { formatAdminDateTime } from "./format"

// Xuất CSV của màn Lead (#171): mở đúng tiếng Việt trong Excel và không chạy được công thức. Hàm thuần.
//
// - UTF-8 có BOM (EF BB BF) + xuống dòng CRLF: Excel trên Windows/Mac nhận ra UTF-8, không vỡ dấu.
// - Mọi ô đặt trong ngoặc kép, `"` nhân đôi (RFC 4180), nên dấu phẩy / xuống dòng trong ô không vỡ cột.
// - Chống chèn công thức (CSV injection): ô bắt đầu bằng = + - @ tab hoặc CR được thêm `'` ở đầu — Excel,
//   LibreOffice, Google Sheets coi là chữ. Cùng luật với bản chép sang Sheet (`toSheetCell`, lib/lead-sheet.ts).
//   Áp cho mọi ô lấy từ dữ liệu khách hoặc Tư vấn viên nhập (họ tên, email, nguồn, ghi chú…).

export const CSV_BOM = "﻿"

export function csvSafeCell(value: string): string {
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
}

function quote(value: string): string {
  return `"${value.replace(/"/g, '""')}"`
}

/** Một dòng Lead đủ để xuất (khớp `LeadExportRow` của lib/admin/leads.ts). */
export type LeadCsvRow = {
  receivedAt: Date
  name: string
  phone: string
  birthday: string | null
  gender: string | null
  email: string | null
  course: string | null
  source: string
  status: string
  note: string
  callBackAt: Date | null
  phoneCount: number
  recentDuplicate: boolean
  policyVersion: string
  consentShownAt: Date
}

const COLUMNS: readonly { header: string; value: (row: LeadCsvRow) => string }[] = [
  { header: "Nhận lúc", value: (row) => formatCsvDateTime(row.receivedAt) },
  { header: "Họ tên", value: (row) => row.name },
  // SĐT lưu dạng chuỗi số (CHECK leads_phone_format): giữ là chữ. Excel có thể bỏ số 0 đầu khi mở thẳng file —
  // xem docs/admin.md → Lead → Xuất CSV (mở bằng Data › From Text/CSV, cột SĐT chọn Text).
  { header: "Số điện thoại", value: (row) => row.phone },
  { header: "Số lần gửi (cùng SĐT)", value: (row) => String(row.phoneCount) },
  { header: "Gửi lại trong 24 giờ", value: (row) => (row.recentDuplicate ? "Có" : "") },
  { header: "Ngày sinh", value: (row) => row.birthday ?? "" },
  { header: "Giới tính", value: (row) => row.gender ?? "" },
  { header: "Email", value: (row) => row.email ?? "" },
  { header: "Khoá quan tâm", value: (row) => row.course ?? "" },
  { header: "Nguồn", value: (row) => row.source },
  { header: "Trạng thái", value: (row) => leadStatusLabel(row.status) },
  { header: "Ghi chú", value: (row) => row.note },
  { header: "Hẹn gọi lại", value: (row) => (row.callBackAt ? formatCsvDateTime(row.callBackAt) : "") },
  { header: "Phiên bản Chính sách bảo mật", value: (row) => row.policyVersion },
  { header: "Hiện dòng đồng ý lúc", value: (row) => formatCsvDateTime(row.consentShownAt) },
]

/** `dd/MM/yyyy HH:mm` giờ Việt Nam — luôn đủ năm (file CSV được giữ lâu, khác với màn hình). */
export function formatCsvDateTime(date: Date): string {
  // Ép năm khác hẳn để formatAdminDateTime không rút gọn, rồi tự ghép lại cho đủ cả ngày lẫn giờ.
  const full = formatAdminDateTime(date, new Date(0))
  const short = formatAdminDateTime(date, date)
  return `${full} ${short.slice(-5)}`
}

export function leadsToCsv(rows: readonly LeadCsvRow[]): string {
  const lines = [
    COLUMNS.map((column) => quote(column.header)),
    ...rows.map((row) => COLUMNS.map((column) => quote(csvSafeCell(column.value(row))))),
  ]
  return CSV_BOM + lines.map((cells) => cells.join(",")).join("\r\n") + "\r\n"
}

/** Tên file: `lead-YYYY-MM-DD.csv` theo ngày Việt Nam. */
export function leadCsvFilename(now: Date = new Date()): string {
  const [day, month, year] = formatAdminDateTime(now, new Date(0)).split("/")
  return `lead-${year}-${month}-${day}.csv`
}
