// Chữ thường từ nội dung Markdown — cho đoạn trích trên thẻ, thẻ meta description và JSON-LD, là những chỗ không
// render được Markdown. Hàm thuần, cố ý không dùng bộ phân tích Markdown đầy đủ: thẻ Bảng tin là client component,
// kéo micromark vào chỉ để lấy một câu là quá nặng. Không dùng lookbehind (Safari trước 16.4 báo lỗi cú pháp).

const HEADING = /^ {0,3}#{1,6}(?:\s+|$)/
const UNDERLINE = /^ {0,3}(?:=+|-{2,})\s*$/
const RULE = /^ {0,3}(?:-(?:\s*-){2,}|\*(?:\s*\*){2,}|_(?:\s*_){2,})\s*$/
const LIST_ITEM = /^\s*(?:[-+*]|(\d{1,9})[.)])\s+/
const FENCE = /^ {0,3}(?:```|~~~)/

// Ký tự đã thoát (`\*`) hoặc nằm trong code được đổi tạm sang vùng Private Use để các bước sau không hiểu là ký hiệu.
const PUNCTUATION = /[!-/:-@[-`{-~]/g
const hide = (text: string) => text.replace(PUNCTUATION, (char) => String.fromCharCode(0xe000 + char.charCodeAt(0)))
const reveal = (text: string) => text.replace(/[\ue021-\ue07e]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0xe000))

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " }

function decodeEntity(match: string, body: string): string {
  if (body[0] !== "#") return ENTITIES[body] ?? match
  const code = /^#x/i.test(body) ? Number.parseInt(body.slice(2), 16) : Number(body.slice(1))
  return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match
}

/** Bỏ ký hiệu trong dòng: đậm, nghiêng, gạch ngang, liên kết (giữ chữ), ảnh (bỏ hẳn), code, ký tự thoát. */
function inlineText(markdown: string): string {
  const text = markdown
    .replace(/\\\n/g, " ")
    .replace(/\\([!-/:-@[-`{-~])|(`{1,2})([^`]+)\2/g, (_, escaped?: string, _ticks?: string, code?: string) => hide(escaped ?? code ?? ""))
    .replace(/!\[[^\]]*\]\((?:<[^<>]*>|[^\s()]*(?:\([^()]*\)[^\s()]*)*)(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g, "")
    .replace(
      /\[([^[\]]*(?:\[[^[\]]*\][^[\]]*)*)\]\((?:<[^<>]*>|[^\s()]*(?:\([^()]*\)[^\s()]*)*)(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g,
      "$1",
    )
    .replace(/<((?:https?:\/\/|mailto:)[^\s<>]+)>/g, "$1")
    // Dấu * mở nhấn mạnh khi dính vào chữ phía sau; "2 * 3" và "4*, 5*" thì không.
    .replace(/(^|[^\p{L}\p{N}*])\*\*(?=\S)([\s\S]*?\S)\*\*|\*\*(?=[^\s\p{P}])([\s\S]*?\S)\*\*/gu, "$1$2$3")
    .replace(/(^|[^\p{L}\p{N}*])\*(?=[^\s*])([^*]*[^\s*])\*|\*(?=[^\s\p{P}])([^*]*[^\s*])\*/gu, "$1$2$3")
    // Dấu _ chỉ tính ở ranh giới từ, nên snake_case giữ nguyên.
    .replace(/(^|[^\p{L}\p{N}_])__(?=[^\s_])([\s\S]*?\S)__(?![\p{L}\p{N}_])/gu, "$1$2")
    .replace(/(^|[^\p{L}\p{N}_])_(?=[^\s_])([\s\S]*?[^\s_])_(?![\p{L}\p{N}_])/gu, "$1$2")
    .replace(/~~(?=\S)([\s\S]*?\S)~~/g, "$1")
    .replace(/&(#x[\da-f]{1,6}|#\d{1,7}|[a-z]+);/gi, decodeEntity)
  return reveal(text).replace(/\s+/g, " ").trim()
}

/**
 * Đoạn văn đầu tiên của nội dung Markdown, dạng chữ thường một dòng. Bỏ qua tiêu đề, ảnh, đường kẻ, bảng, khối code
 * đứng trước. Không có đoạn văn nào → các mục danh sách đầu tiên ("a · b"), rồi tới tiêu đề đầu tiên, rồi "".
 */
export function firstParagraphText(markdown: string): string {
  let paragraph: string[] = []
  let list: string[] = []
  let firstList = ""
  let firstHeading = ""
  let inFence = false

  const endList = () => {
    firstList ||= list.map(inlineText).filter(Boolean).join(" · ")
    list = []
  }
  const endParagraph = () => {
    const text = inlineText(paragraph.join("\n"))
    paragraph = []
    return text
  }

  for (const rawLine of [...markdown.replace(/\r\n?/g, "\n").split("\n"), ""]) {
    const line = rawLine.replace(/^ {0,3}>\s?/, "")
    const isFence = FENCE.test(line)
    const item = LIST_ITEM.exec(line)
    const isRule = RULE.test(line)

    if (paragraph.length && UNDERLINE.test(line)) {
      // "Tiêu đề" gạch dưới bằng === hoặc ---.
      firstHeading ||= endParagraph()
      continue
    }
    // Giữa đoạn văn, danh sách số chỉ bắt đầu được từ 1 (như Markdown): "…năm\n2026. Lớp…" vẫn là đoạn văn.
    const startsList = item && !isRule && !(paragraph.length && item[1] && item[1] !== "1")
    if (inFence || isFence || !line.trim() || isRule || HEADING.test(line) || startsList || /^\s*\|/.test(line)) {
      const text = endParagraph()
      if (text) return text
      if (isFence) inFence = !inFence
      else if (inFence) continue
      else if (startsList) list.push(line.slice(item[0].length))
      else endList()
      if (HEADING.test(line)) firstHeading ||= inlineText(line.replace(HEADING, "").replace(/\s+#+\s*$/, ""))
      continue
    }
    // Dòng nối tiếp của một mục danh sách thuộc về mục đó.
    if (list.length) list[list.length - 1] += `\n${line}`
    else paragraph.push(line)
  }
  return firstList || firstHeading
}
