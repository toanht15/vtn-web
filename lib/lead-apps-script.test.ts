import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"
import { describe, expect, it } from "vitest"

// Chạy đúng đoạn Apps Script mẫu trong docs/ops/lead-google-sheet.md (đoạn ```js đầu tiên) với Sheet giả,
// để script người vận hành dán vào không lệch khỏi báo cáo review P0-2/P0-3: sai secret thì không ghi,
// mọi giá trị được bọc chống chèn công thức, cùng một mã Lead gửi lại không ghi trùng (#157).

const doc = readFileSync(new URL("../docs/ops/lead-google-sheet.md", import.meta.url), "utf8")
const script = /```js\n([\s\S]*?)```/.exec(doc)?.[1] ?? ""

type Row = [Date, ...string[]]

function deployScript(secretProperty: string | null) {
  const rows: Row[] = []
  const locks = { held: 0, waited: 0 }
  const sheet = {
    appendRow: (row: Row) => rows.push(row),
    getRange: (a1: string) => {
      if (a1 !== "I:I") throw new Error(`Sheet giả chỉ hỗ trợ cột I, nhận ${a1}`)
      return {
        createTextFinder: (text: string) => {
          let entireCell = false
          const finder = {
            matchEntireCell: (value: boolean) => ((entireCell = value), finder),
            findNext: () => (rows.some((row) => (entireCell ? row[8] === text : String(row[8] ?? "").includes(text))) ? {} : null),
          }
          return finder
        },
      }
    },
  }
  const context = {
    LockService: {
      getScriptLock: () => ({
        waitLock: () => {
          locks.waited++
          locks.held++
        },
        releaseLock: () => {
          locks.held--
        },
      }),
    },
    PropertiesService: {
      getScriptProperties: () => ({ getProperty: (key: string) => (key === "LEAD_SHEET_SECRET" ? secretProperty : null) }),
    },
    SpreadsheetApp: {
      getActive: () => ({ getSheetByName: (name: string) => (name === "Lead" ? sheet : null) }),
    },
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput: (text: string) => ({ setMimeType: () => JSON.parse(text) as { ok: boolean } }),
    },
  }
  runInNewContext(script, context)
  const { doPost } = context as unknown as { doPost: (e: unknown) => { ok: boolean } }
  return {
    rows,
    locks,
    post: (body: unknown) => doPost({ postData: { contents: typeof body === "string" ? body : JSON.stringify(body) } }),
  }
}

const lead = {
  id: "0b6f3c1e-8d2a-4f5b-9c7e-1a2b3c4d5e6f",
  name: "Nguyễn Văn An",
  phone: "0382602840",
  source: "Trang chủ · Chân trang",
  receivedAt: "2026-11-14T02:30:00.000Z",
  secret: "s3cret",
}

describe("Apps Script mẫu (docs/ops/lead-google-sheet.md)", () => {
  it("tài liệu có đoạn script", () => {
    expect(script).toContain("function doPost(e)")
  })

  it("đúng secret → ghi một dòng đủ 9 cột (cột cuối là mã Lead), số điện thoại giữ số 0 ở đầu", () => {
    const sheet = deployScript("s3cret")

    expect(sheet.post(lead)).toEqual({ ok: true })
    expect(sheet.rows).toHaveLength(1)
    const [receivedAt, ...cells] = sheet.rows[0]
    expect(receivedAt.toISOString()).toBe(lead.receivedAt)
    expect(cells).toEqual(["Nguyễn Văn An", "'0382602840", "", "", "", "", "Trang chủ · Chân trang", lead.id])
  })

  it("cùng mã Lead gửi lại (worker thử lại sau khi mất phản hồi) → báo đã ghi, không thêm dòng", () => {
    const sheet = deployScript("s3cret")
    expect(sheet.post(lead)).toEqual({ ok: true })
    expect(sheet.post(lead)).toEqual({ ok: true })
    expect(sheet.post({ ...lead, id: "a1b2c3d4-0000-4000-8000-000000000000" })).toEqual({ ok: true })

    expect(sheet.rows.map((row) => row[8])).toEqual([lead.id, "a1b2c3d4-0000-4000-8000-000000000000"])
    expect(sheet.locks).toEqual({ held: 0, waited: 3 }) // khoá luôn được nhả, kể cả nhánh bỏ qua
  })

  it("không có mã Lead (bản site cũ) → vẫn ghi, cột mã để trống", () => {
    const sheet = deployScript("s3cret")
    sheet.post({ ...lead, id: undefined })
    sheet.post({ ...lead, id: undefined })

    expect(sheet.rows).toHaveLength(2)
    expect(sheet.rows[0][8]).toBe("")
  })

  it("thiếu hoặc sai thời điểm nhận → lấy giờ script nhận, không ghi Invalid Date", () => {
    const sheet = deployScript("s3cret")
    sheet.post({ ...lead, receivedAt: undefined })
    sheet.post({ ...lead, receivedAt: "không phải ngày" })

    for (const [receivedAt] of sheet.rows) expect(Number.isNaN(receivedAt.getTime())).toBe(false)
  })

  it("sai secret, thiếu secret hoặc secret khác kiểu → từ chối, không ghi", () => {
    const sheet = deployScript("s3cret")
    for (const secret of ["sai", "s3cre", "s3cret ", "", undefined, null, ["s3cret"]]) {
      expect(sheet.post({ ...lead, secret }), JSON.stringify(secret)).toEqual({ ok: false })
    }
    expect(sheet.rows).toHaveLength(0)
  })

  it("chưa đặt thuộc tính LEAD_SHEET_SECRET → từ chối mọi request, kể cả secret rỗng", () => {
    for (const property of [null, ""]) {
      const sheet = deployScript(property)
      expect(sheet.post({ ...lead, secret: "" })).toEqual({ ok: false })
      expect(sheet.post(lead)).toEqual({ ok: false })
      expect(sheet.rows).toHaveLength(0)
    }
  })

  it("body hỏng → từ chối, không ném lỗi", () => {
    const sheet = deployScript("s3cret")
    for (const body of ["không phải JSON", "null", "1", ""]) {
      expect(sheet.post(body), body).toEqual({ ok: false })
    }
    expect(sheet.rows).toHaveLength(0)
  })

  it.each(["=", "+", "-", "@", "\t", "\r"])("tự bọc giá trị bắt đầu bằng %j ở mọi cột chữ", (char) => {
    const sheet = deployScript("s3cret")
    const evil = `${char}HYPERLINK("https://attacker")`
    sheet.post({ ...lead, name: evil, birthday: evil, gender: evil, email: evil, course: evil, source: evil })

    const [, name, phone, ...rest] = sheet.rows[0]
    rest.pop() // mã Lead
    expect(phone).toBe("'0382602840")
    for (const value of [name, ...rest]) expect(value).toBe(`'${evil}`)
  })

  it("giá trị site đã bọc thì giữ nguyên, không bọc hai lần", () => {
    const sheet = deployScript("s3cret")
    sheet.post({ ...lead, name: "'=1+1" })
    expect(sheet.rows[0][1]).toBe("'=1+1")
  })
})
