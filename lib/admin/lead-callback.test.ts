import { describe, expect, it } from "vitest"

import {
  callbackAfterCall,
  callbackChange,
  callbackPresets,
  callbackSuffix,
  formatCallback,
  formatCallbackFull,
  parseCallbackInput,
  startOfTomorrow,
  toCallbackInput,
} from "./lead-callback"

/** Giờ Việt Nam. */
const vn = (text: string) => new Date(`${text.replace(" ", "T")}:00+07:00`)
const presets = (now: string) => callbackPresets(vn(now)).map((p) => [p.label, formatCallbackFull(p.at)])

describe("giờ gợi ý để hẹn gọi lại", () => {
  it("buổi sáng: có cả Sau 2 giờ (làm tròn lên 15 phút) và Chiều nay", () => {
    // 24/12/2026 là Thứ Năm.
    expect(presets("2026-12-24 09:07")).toEqual([
      ["Sau 2 giờ", "11:15 24/12/2026"],
      ["Chiều nay", "14:00 24/12/2026"],
      ["Sáng mai", "09:00 25/12/2026"],
      ["Chiều mai", "14:00 25/12/2026"],
      ["Thứ Hai tuần sau", "09:00 28/12/2026"],
    ])
  })

  it("sát 14:00 thì bỏ Chiều nay; tối muộn thì bỏ Sau 2 giờ", () => {
    expect(presets("2026-12-24 13:30").map(([label]) => label)).toEqual(["Sau 2 giờ", "Sáng mai", "Chiều mai", "Thứ Hai tuần sau"])
    expect(presets("2026-12-24 18:01").map(([label]) => label)).toEqual(["Sáng mai", "Chiều mai", "Thứ Hai tuần sau"])
  })

  it("Chủ Nhật: ngày mai đã là Thứ Hai nên không lặp; Thứ Hai: tuần sau là 7 ngày nữa; qua năm mới", () => {
    expect(presets("2026-12-27 10:00").map(([label]) => label)).not.toContain("Thứ Hai tuần sau")
    expect(presets("2026-12-28 10:00").at(-1)).toEqual(["Thứ Hai tuần sau", "09:00 04/01/2027"])
    expect(presets("2026-12-31 20:00")[0]).toEqual(["Sáng mai", "09:00 01/01/2027"])
  })

  it("rạng sáng ở Việt Nam còn là hôm trước theo UTC: vẫn tính theo ngày Việt Nam", () => {
    expect(presets("2026-12-24 00:30").slice(0, 3)).toEqual([
      ["Sau 2 giờ", "02:30 24/12/2026"],
      ["Chiều nay", "14:00 24/12/2026"],
      ["Sáng mai", "09:00 25/12/2026"],
    ])
  })
})

describe("gọi xong thì lịch hẹn nào còn", () => {
  const now = vn("2026-12-24 10:00")
  it("lịch tới hết hôm nay (kể cả chưa tới giờ) là xong; lịch từ ngày mai còn nguyên", () => {
    expect(startOfTomorrow(now)).toEqual(vn("2026-12-25 00:00"))
    expect(callbackAfterCall(vn("2026-12-20 09:00"), "khong_lien_lac_duoc", now)).toBeNull()
    expect(callbackAfterCall(vn("2026-12-24 23:59"), "da_lien_he", now)).toBeNull()
    expect(callbackAfterCall(vn("2026-12-25 00:00"), "da_lien_he", now)).toEqual(vn("2026-12-25 00:00"))
    expect(callbackAfterCall(null, "da_lien_he", now)).toBeNull()
  })
  it("trạng thái đã xong việc (hoặc trả về Mới) thì bỏ cả lịch ngày sau", () => {
    for (const status of ["da_dang_ky", "khong_quan_tam", "moi"] as const) expect(callbackAfterCall(vn("2026-12-28 09:00"), status, now)).toBeNull()
  })
})

describe("ghi giờ hẹn", () => {
  const now = vn("2026-12-24 10:00")
  it.each([
    ["2026-12-24 14:00", "14:00 hôm nay"],
    ["2026-12-25 09:00", "09:00 ngày mai"],
    ["2026-12-23 09:00", "09:00 hôm qua"],
    ["2026-12-28 09:00", "09:00 Thứ Hai 28/12"],
    ["2027-01-04 09:00", "09:00 Thứ Hai 04/01/2027"],
  ])("%s → %s", (at, text) => {
    expect(formatCallback(vn(at), now)).toBe(text)
  })

  it("ô chọn ngày giờ luôn hiểu là giờ Việt Nam, đi và về khớp nhau", () => {
    expect(parseCallbackInput("2026-12-25T09:30")).toEqual(new Date("2026-12-25T02:30:00Z"))
    expect(toCallbackInput(new Date("2026-12-24T17:30:00Z"))).toBe("2026-12-25T00:30")
    for (const bad of ["", "2026-12-25", "2026-13-40T09:00", "ngày mai"]) expect(parseCallbackInput(bad)).toBeNull()
  })

  it("câu trong Lịch sử: hẹn, dời, bỏ, gọi theo hẹn mà kết quả như cũ", () => {
    const a = "2026-12-24T07:00:00.000Z"
    const b = "2026-12-25T02:00:00.000Z"
    expect(callbackChange({ from: null, to: b })).toBe("Hẹn gọi lại 09:00 25/12/2026")
    expect(callbackChange({ from: a, to: b })).toBe("Dời hẹn gọi lại: 14:00 24/12/2026 → 09:00 25/12/2026")
    expect(callbackChange({ from: a, to: null })).toBe("Bỏ hẹn gọi lại 14:00 24/12/2026")
    expect(callbackChange({ from: a, to: null, status: "khong_lien_lac_duoc" })).toBe("Đã gọi theo hẹn 14:00 24/12/2026, vẫn Không liên lạc được")
    expect(callbackSuffix({ callBackFrom: null, callBackTo: b })).toBe(", hẹn gọi lại 09:00 25/12/2026")
    expect(callbackSuffix({ callBackFrom: a, callBackTo: null })).toBe(", xong lịch hẹn 14:00 24/12/2026")
    expect(callbackSuffix({ from: "moi", to: "da_lien_he" })).toBe("")
  })
})
