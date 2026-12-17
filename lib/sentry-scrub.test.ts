import { describe, expect, it } from "vitest"

import { FILTERED, scrubEvent, scrubString, scrubValue } from "@/lib/sentry-scrub"

const LEAD = { name: "Nguyễn Văn An", phone: "0912345678", email: "an.nguyen@example.com", course: "NVSP", source: "Trang chủ" }

describe("scrubString", () => {
  it.each([
    ["Gọi 0912345678 nhé", "Gọi [phone] nhé"],
    ["SĐT: 0912 345 678.", "SĐT: [phone]."],
    ["+84 912.345.678", "[phone]"],
    ["84912345678", "[phone]"],
    ["SĐT 912345678 không có số 0 đầu", "SĐT [phone] không có số 0 đầu"],
    ["Email an.nguyen@example.com sai", "Email [email] sai"],
    ["nguyễn.an@trường.vn", "[email]"],
  ])("%s → %s", (input, output) => {
    expect(scrubString(input)).toBe(output)
  })

  it("giá trị ô tìm ?q= (màn Lead tìm theo họ tên, #171) luôn bị thay", () => {
    expect(scrubString("/admin/lead?trang-thai=moi&q=Nguy%E1%BB%85n%20An&trang=2")).toBe(`/admin/lead?trang-thai=moi&q=${FILTERED}&trang=2`)
    expect(scrubString("q=Tr%E1%BA%A7n")).toBe(`q=${FILTERED}`)
    expect(scrubString("faq=1")).toBe("faq=1")
  })

  it("giữ nguyên số không phải SĐT: mã lỗi, timestamp, số dòng", () => {
    for (const text of ["HTTP 503", "at chunk.js:12:4031", "1734567890123", "id 12345678", "phí 1.500.000đ", "v1.123456789"]) {
      expect(scrubString(text)).toBe(text)
    }
  })
})

describe("scrubValue", () => {
  it("object có dáng Lead hoặc tin nhắn chat bị thay cả object", () => {
    expect(scrubValue({ lead: LEAD, ok: false })).toEqual({ lead: FILTERED, ok: false })
    expect(scrubValue([{ role: "user", text: "Em tên An, 0912345678" }])).toEqual([FILTERED])
  })

  it("khoá nhạy cảm bị thay giá trị ở mọi độ sâu", () => {
    expect(scrubValue({ a: { b: { messages: ["x"], body: "{}", cookie: "sid=1", name: "An", status: 502 } } })).toEqual({
      a: { b: { messages: FILTERED, body: FILTERED, cookie: FILTERED, name: FILTERED, status: 502 } },
    })
  })

  it("quá sâu thì cắt, không đệ quy vô hạn", () => {
    let deep: Record<string, unknown> = { leaf: "0912345678" }
    for (let i = 0; i < 20; i++) deep = { next: deep }
    expect(JSON.stringify(scrubValue(deep))).not.toContain("0912345678")
  })
})

describe("scrubEvent", () => {
  // Sự kiện lỗi /api/lead như SDK server điền: body Lead, cookie, header, IP người dùng.
  const leadEvent = {
    event_id: "e1",
    message: "Lead lỗi cho an.nguyen@example.com",
    user: { ip_address: "203.0.113.5", email: "an.nguyen@example.com" },
    request: {
      method: "POST",
      url: "https://vtn.edu.vn/api/lead?phone=0912345678",
      query_string: "phone=0912345678",
      data: JSON.stringify(LEAD),
      cookies: { session: "abc" },
      env: { REMOTE_ADDR: "203.0.113.5" },
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0",
        Cookie: "session=abc",
        Authorization: "Bearer secret",
        "X-Forwarded-For": "203.0.113.5",
      },
    },
    exception: {
      values: [
        {
          type: "Error",
          value: "Không ghi được Lead 0912345678",
          stacktrace: { frames: [{ filename: "app/api/lead/route.ts", lineno: 30, vars: { body: LEAD, attempt: 1 } }] },
        },
      ],
    },
    breadcrumbs: [
      { category: "fetch", data: { method: "POST", url: "/api/lead", status_code: 502 } },
      { category: "console", message: "Gửi Lead: 0912345678 / an.nguyen@example.com", data: { arguments: [LEAD] } },
    ],
    extra: { payload: LEAD, messages: [{ role: "user", text: "tư vấn giúp em" }] },
    contexts: { os: { name: "macOS" }, browser: { name: "Chrome" } },
    tags: { route: "/api/lead" },
  }

  const scrubbed = scrubEvent(leadEvent)
  const json = JSON.stringify(scrubbed)

  it("không còn SĐT, email, họ tên, cookie hay body Lead ở bất kỳ đâu", () => {
    for (const secret of ["0912345678", "an.nguyen@example.com", "Nguyễn Văn An", "session", "Bearer", "203.0.113.5"]) {
      expect(json).not.toContain(secret)
    }
  })

  it("bỏ user, body request, cookie, env; chỉ giữ header kỹ thuật", () => {
    expect(scrubbed.user).toBeUndefined()
    expect(scrubbed.request).not.toHaveProperty("data")
    expect(scrubbed.request).not.toHaveProperty("cookies")
    expect(scrubbed.request).not.toHaveProperty("env")
    expect(scrubbed.request.headers).toEqual({ "Content-Type": "application/json", "User-Agent": "Mozilla/5.0" })
    expect(scrubbed.request.url).toBe("https://vtn.edu.vn/api/lead?phone=[phone]")
  })

  it("giữ thông tin cần để sửa lỗi: loại lỗi, stack, route, breadcrumb fetch, trình duyệt", () => {
    expect(scrubbed.event_id).toBe("e1")
    expect(scrubbed.request.method).toBe("POST")
    expect(scrubbed.exception.values[0]).toMatchObject({
      type: "Error",
      value: "Không ghi được Lead [phone]",
      stacktrace: { frames: [{ filename: "app/api/lead/route.ts", lineno: 30, vars: { body: FILTERED, attempt: 1 } }] },
    })
    expect(scrubbed.breadcrumbs[0].data).toEqual({ method: "POST", url: "/api/lead", status_code: 502 })
    expect(scrubbed.contexts).toEqual({ os: { name: "macOS" }, browser: { name: "Chrome" } })
    expect(scrubbed.tags).toEqual({ route: "/api/lead" })
  })

  it("không sửa sự kiện gốc", () => {
    expect(leadEvent.user.email).toBe("an.nguyen@example.com")
    expect(leadEvent.request.data).toContain("0912345678")
  })

  it("lọc cả logentry (message có tham số)", () => {
    expect(scrubEvent({ logentry: { message: "Lead %s lỗi", params: ["0912345678", LEAD] } }).logentry).toEqual({
      message: "Lead %s lỗi",
      params: ["[phone]", FILTERED],
    })
  })

  it("màn Lead (#171): ô tìm ?q= dạng mảng / object và ghi chú của Tư vấn viên không lọt ra", () => {
    const pairs = scrubEvent({ request: { query_string: [["q", "Nguyễn An"], ["trang", "2"]] } })
    expect(pairs.request?.query_string).toEqual([["q", FILTERED], ["trang", "2"]])
    const object = scrubEvent({ request: { query_string: { q: "Nguyễn An" } } })
    expect(object.request?.query_string).toEqual({ q: FILTERED })
    const note = scrubEvent({ extra: { lead: { note: "Hẹn gọi lại chiều mai" }, ghiChu: "Nhà ở Quận 3" } })
    expect(JSON.stringify(note)).not.toMatch(/Hẹn gọi|Quận 3/)
  })

  it("sự kiện không có request/exception vẫn đi qua được", () => {
    expect(scrubEvent({ message: "boom" })).toEqual({ message: "boom" })
  })
})
