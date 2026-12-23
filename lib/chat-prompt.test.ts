import { describe, expect, it } from "vitest"

import { WELCOME_TEXT, buildChatRequest as build, buildChatRequestFromData, fallbackText } from "@/lib/chat-prompt"

const KNOWLEDGE = "Khoá học: Nghiệp vụ Văn thư Lưu trữ"
const HOTLINE = "038.260.2840"
const TODAY = "2026-12-23"

const buildWithHotline = (messages: Parameters<typeof build>[0], knowledge: string, hotline: string) =>
  build(messages, knowledge, hotline, TODAY)

const buildChatRequest = (messages: Parameters<typeof buildWithHotline>[0], knowledge: string) =>
  buildWithHotline(messages, knowledge, HOTLINE)

describe("buildChatRequest", () => {
  it("loại bỏ message WELCOME (chỉ là UI) khỏi các lượt gửi model", () => {
    const { turns } = buildChatRequest(
      [
        { role: "bot", text: WELCOME_TEXT },
        { role: "user", text: "có khoá nào về văn thư?" },
      ],
      KNOWLEDGE,
    )

    expect(turns).toEqual([{ role: "user", text: "có khoá nào về văn thư?" }])
  })

  it("map role bot → model và user → user", () => {
    const { turns } = buildChatRequest(
      [
        { role: "user", text: "khoá X học gì?" },
        { role: "bot", text: "Khoá X gồm..." },
        { role: "user", text: "thế còn đợt sau?" },
      ],
      KNOWLEDGE,
    )

    expect(turns).toEqual([
      { role: "user", text: "khoá X học gì?" },
      { role: "model", text: "Khoá X gồm..." },
      { role: "user", text: "thế còn đợt sau?" },
    ])
  })

  it("nhúng digest tri thức khoá học vào system prompt", () => {
    const { system } = buildChatRequest([{ role: "user", text: "hi" }], KNOWLEDGE)
    expect(system).toContain(KNOWLEDGE)
  })

  it("system prompt chỉ dẫn trả lời bằng tiếng Việt", () => {
    const { system } = buildChatRequest([{ role: "user", text: "hi" }], KNOWLEDGE)
    expect(system).toContain("tiếng Việt")
  })

  it("system prompt cấm bịa: chỉ trả lời theo dữ liệu, thiếu thì nói chưa có", () => {
    const { system } = buildChatRequest([{ role: "user", text: "hi" }], KNOWLEDGE)
    expect(system).toContain("không bịa")
    expect(system).toContain("chưa có thông tin")
  })

  it("system prompt giữ phạm vi: lạc đề thì kéo về chủ đề khoá học VTN", () => {
    const { system } = buildChatRequest([{ role: "user", text: "hi" }], KNOWLEDGE)
    expect(system).toContain("lạc đề")
  })

  it("system prompt hướng escalation tới hotline và Form đăng ký tư vấn", () => {
    const { system } = buildChatRequest([{ role: "user", text: "hi" }], KNOWLEDGE)
    expect(system).toContain("038.260.2840")
    expect(system).toContain("để lại thông tin")
  })

  it("hotline trong system prompt lấy từ Thông tin công ty, không viết cứng (#198)", () => {
    const { system } = buildWithHotline([{ role: "user", text: "hi" }], KNOWLEDGE, "0909.169.169")
    expect(system).toContain("gọi hotline 0909.169.169")
    expect(system).not.toContain("038.260.2840")
  })

  it("system prompt cấm xin số điện thoại/thông tin cá nhân trong chat, hướng sang Form (D10)", () => {
    const { system } = buildChatRequest([{ role: "user", text: "hi" }], KNOWLEDGE)
    expect(system).toContain("Không xin số điện thoại")
    expect(system).toContain("Form đăng ký tư vấn")
  })

  it("system prompt yêu cầu trình bày Markdown có danh sách cho dễ đọc", () => {
    const { system } = buildChatRequest([{ role: "user", text: "hi" }], KNOWLEDGE)
    expect(system).toContain("Markdown")
    expect(system).toContain("danh sách")
  })
})

describe("ngày hôm nay trong system prompt", () => {
  it("nói rõ hôm nay là ngày nào (giờ Việt Nam) và không giới thiệu đợt đã qua", () => {
    const { system } = buildChatRequest([{ role: "user", text: "Khi nào khai giảng đợt tới?" }], KNOWLEDGE)
    expect(system).toContain("Hôm nay là 2026-12-23")
    expect(system).toContain("giờ Việt Nam")
    expect(system).toContain("Đợt đang tuyển")
  })

  it("buildChatRequestFromData lọc đợt theo đúng ngày đó", () => {
    const cohort = (code: string, startDate: string) => ({ code, startDate, sessionCount: 1, schedule: "T7" })
    const course = {
      slug: "a", title: "A", categoryId: "", universityId: "", summary: "", image: "", audience: "", certificate: "",
      instructors: "", info: "", syllabus: "", cohorts: [cohort("K38", "2026-12-23"), cohort("K39", "2026-12-24")],
    }
    const { system } = buildChatRequestFromData([], { courses: [course], categories: [], universities: [], hotline: HOTLINE }, TODAY)
    expect(system).toContain("K39")
    expect(system).not.toContain("K38")
  })
})

describe("fallbackText", () => {
  it("mời gọi đúng hotline đang cài ở Thông tin công ty (#198)", () => {
    expect(fallbackText("0909.169.169")).toBe(
      "Xin lỗi, hệ thống tư vấn đang bận. Bạn vui lòng gọi hotline 0909.169.169 hoặc để lại thông tin để tư vấn viên liên hệ nhé.",
    )
  })

  it("chưa biết hotline (không đọc được DB) → chỉ mời để lại thông tin, không bịa số", () => {
    expect(fallbackText()).toBe("Xin lỗi, hệ thống tư vấn đang bận. Bạn vui lòng để lại thông tin để tư vấn viên liên hệ nhé.")
    expect(fallbackText("  ")).toBe(fallbackText())
  })
})
