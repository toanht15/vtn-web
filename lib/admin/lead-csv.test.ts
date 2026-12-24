import { describe, expect, it } from "vitest"

import { CSV_BOM, csvSafeCell, formatCsvDateTime, leadCsvFilename, type LeadCsvRow, leadsToCsv } from "./lead-csv"
import { foldVietnamese } from "@/lib/vn-fold"

import { leadHistorySummary } from "./leads"

const row: LeadCsvRow = {
  receivedAt: new Date("2026-12-17T02:05:00Z"),
  name: "Nguyễn Văn An",
  phone: "0901234567",
  birthday: "1995-03-04",
  gender: "Nam",
  email: "an@example.com",
  course: "NVSP Mầm non",
  source: "Trang chủ · Chân trang",
  status: "da_lien_he",
  note: 'Gọi lại "chiều mai",\nhỏi học phí',
  callBackAt: new Date("2026-12-18T02:00:00Z"),
  phoneCount: 2,
  recentDuplicate: true,
  policyVersion: "2026-12-16",
  consentShownAt: new Date("2026-12-17T02:04:00Z"),
}

function parse(csv: string): string[][] {
  // Đủ cho test: ô luôn trong ngoặc kép, `""` là một dấu ngoặc.
  const body = csv.slice(CSV_BOM.length)
  const rows: string[][] = []
  let cells: string[] = []
  let cell = ""
  let quoted = false
  const endCell = () => {
    cells.push(cell)
    cell = ""
  }
  for (let i = 0; i < body.length; i++) {
    const c = body[i]
    if (quoted) {
      if (c === '"' && body[i + 1] === '"') {
        cell += '"'
        i++
      } else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
    else if (c === ",") endCell()
    else if (c === "\r" && body[i + 1] === "\n") {
      endCell()
      rows.push(cells)
      cells = []
      i++
    }
  }
  return rows
}

describe("Xuất CSV Lead", () => {
  it("có BOM UTF-8 và CRLF để Excel mở đúng tiếng Việt", () => {
    const csv = leadsToCsv([row])
    expect(csv.startsWith("﻿")).toBe(true)
    expect(new TextEncoder().encode(csv).slice(0, 3)).toEqual(new Uint8Array([0xef, 0xbb, 0xbf]))
    expect(csv.endsWith("\r\n")).toBe(true)
  })

  it("mỗi Lead một dòng, đúng cột, dấu phẩy / ngoặc kép / xuống dòng trong ô không vỡ cột", () => {
    const [header, line] = parse(leadsToCsv([row]))
    expect(header).toEqual([
      "Nhận lúc",
      "Họ tên",
      "Số điện thoại",
      "Số lần gửi (cùng SĐT)",
      "Gửi lại trong 24 giờ",
      "Ngày sinh",
      "Giới tính",
      "Email",
      "Khoá quan tâm",
      "Nguồn",
      "Trạng thái",
      "Ghi chú",
      "Hẹn gọi lại",
      "Phiên bản Chính sách bảo mật",
      "Hiện dòng đồng ý lúc",
    ])
    expect(line).toEqual([
      "17/12/2026 09:05",
      "Nguyễn Văn An",
      "0901234567",
      "2",
      "Có",
      "1995-03-04",
      "Nam",
      "an@example.com",
      "NVSP Mầm non",
      "Trang chủ · Chân trang",
      "Đã liên hệ",
      'Gọi lại "chiều mai",\nhỏi học phí',
      "18/12/2026 09:00",
      "2026-12-16",
      "17/12/2026 09:04",
    ])
  })

  it.each(["=HYPERLINK(\"http://x\")", "+1+1", "-2+3", "@SUM(A1)", "\t=1", "\r=1"])("ô bắt đầu bằng ký tự công thức được bọc: %j", (value) => {
    expect(csvSafeCell(value)).toBe(`'${value}`)
    const [, line] = parse(leadsToCsv([{ ...row, name: value, note: value, source: value }]))
    expect(line[1]).toBe(`'${value}`)
    expect(line[9]).toBe(`'${value}`)
    expect(line[11]).toBe(`'${value}`)
  })

  it("giá trị thường không bị đổi; không có Lead vẫn có dòng tiêu đề", () => {
    expect(csvSafeCell("Nguyễn = An")).toBe("Nguyễn = An")
    expect(parse(leadsToCsv([]))).toHaveLength(1)
  })

  it("ngày giờ đủ năm theo giờ Việt Nam; tên file theo ngày Việt Nam", () => {
    expect(formatCsvDateTime(new Date("2026-12-31T17:30:00Z"))).toBe("01/01/2027 00:30")
    expect(leadCsvFilename(new Date("2026-12-31T17:30:00Z"))).toBe("lead-2027-01-01.csv")
  })
})

describe("tìm Lead theo tên", () => {
  it("bỏ dấu tiếng Việt, không phân biệt hoa thường", () => {
    expect(foldVietnamese("Nguyễn Thị Đào ƯỚC")).toBe("nguyen thi dao uoc")
  })
})

describe("Lịch sử Lead", () => {
  it("tóm tắt từng loại thay đổi", () => {
    expect(leadHistorySummary("status-change", { from: "moi", to: "da_lien_he" })).toBe("Đổi trạng thái: Mới → Đã liên hệ")
    expect(leadHistorySummary("note", { note: "Hẹn chiều" })).toBe("Sửa ghi chú: “Hẹn chiều”")
    expect(leadHistorySummary("note", { note: "" })).toBe("Xoá ghi chú")
    expect(leadHistorySummary("sheet-retry", null)).toBe("Gửi lại sang Google Sheet")
  })
})
