// Khung một email giao dịch đơn giản (lời mời, đặt lại mật khẩu, thông báo): lời chào, vài đoạn, một nút,
// chân thư. Trả về cả bản chữ thuần lẫn HTML (style inline — trình đọc thư bỏ <style>). Nội dung truyền vào
// là chữ thuần, được escape ở đây.

export type EmailContent = {
  /** Dòng tiêu đề lớn trong thân thư. */
  heading: string
  paragraphs: readonly string[]
  action?: { label: string; url: string }
  /** Dòng nhỏ cuối thư (vd "Link hết hạn sau…", "Bạn không yêu cầu thì bỏ qua thư này."). */
  footer?: readonly string[]
  /** Màu nút và tiêu đề (mã hex). */
  accent?: string
}

const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ESCAPES[c])
}

export function renderEmail(content: EmailContent): { text: string; html: string } {
  const accent = /^#[0-9a-f]{3,8}$/i.test(content.accent ?? "") ? content.accent! : "#333333"
  const footer = content.footer ?? []

  const text = [
    content.heading,
    "",
    ...content.paragraphs.flatMap((p) => [p, ""]),
    ...(content.action ? [`${content.action.label}: ${content.action.url}`, ""] : []),
    ...footer,
  ]
    .join("\n")
    .trimEnd()

  const p = (body: string, style: string) => `<p style="margin:0 0 16px;${style}">${body}</p>`
  const button = content.action
    ? `<p style="margin:24px 0;"><a href="${escapeHtml(content.action.url)}" style="display:inline-block;background:${accent};color:#ffffff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:8px;">${escapeHtml(content.action.label)}</a></p>` +
      p(`Nút không bấm được? Chép link này vào trình duyệt:<br><span style="word-break:break-all;">${escapeHtml(content.action.url)}</span>`, "font-size:13px;color:#555555;")
    : ""

  const html = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;background:#f5f5f5;font-family:Roboto,Arial,sans-serif;color:#333333;">
<div style="max-width:560px;margin:0 auto;padding:32px 16px;">
<div style="background:#ffffff;border-radius:14px;padding:32px;">
<h1 style="margin:0 0 20px;font-size:22px;color:${accent};">${escapeHtml(content.heading)}</h1>
${content.paragraphs.map((x) => p(escapeHtml(x), "font-size:15px;line-height:1.6;")).join("\n")}
${button}
${footer.map((x) => p(escapeHtml(x), "font-size:13px;color:#555555;")).join("\n")}
</div></div></body></html>`

  return { text, html }
}
