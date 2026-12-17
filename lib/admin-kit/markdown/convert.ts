// Markdown ↔ tài liệu của trình soạn (JSON ProseMirror/Tiptap), hàm thuần — chạy được ở server, client và
// trong test không cần DOM. Đọc Markdown bằng đúng bộ phân tích mà site dùng để render (micromark + GFM, như
// react-markdown + remark-gfm trong components/site/markdown.tsx), ghi ra bằng mdast-util-to-markdown.
//
// Trình soạn chỉ có Đậm, Nghiêng, Tiêu đề, Danh sách, Danh sách số, Liên kết (docs/admin-ui.md §4), cộng
// xuống dòng cứng. Markdown có thứ khác (bảng, ảnh, trích dẫn, code…) → `unsupported`: nơi dùng sửa dạng
// Markdown thô để không làm mất nội dung.
import type { Break, Emphasis, Heading, Link, List, ListItem, Paragraph, PhrasingContent, Root, RootContent, Strong, Text } from "mdast"
import { fromMarkdown } from "mdast-util-from-markdown"
import { gfmFromMarkdown, gfmToMarkdown } from "mdast-util-gfm"
import { toMarkdown } from "mdast-util-to-markdown"
import { gfm } from "micromark-extension-gfm"

/** Mark của Tiptap (StarterKit): bold, italic, link. */
export type DocMark = { type: "bold" } | { type: "italic" } | { type: "link"; attrs: { href: string; title?: string | null } }

export type DocInline = { type: "text"; text: string; marks?: DocMark[] } | { type: "hardBreak" }

export type DocBlock =
  | { type: "paragraph"; content?: DocInline[] }
  | { type: "heading"; attrs: { level: number }; content?: DocInline[] }
  | { type: "bulletList"; content: DocListItem[] }
  | { type: "orderedList"; attrs: { start: number }; content: DocListItem[] }

export type DocListItem = { type: "listItem"; content: DocBlock[] }

/** Tài liệu của trình soạn — đúng hình dạng `editor.getJSON()` / `setContent()` của Tiptap. */
export type EditorDoc = { type: "doc"; content: DocBlock[] }

export type ParseResult = { ok: true; doc: EditorDoc } | { ok: false; unsupported: string[] }

/** Phân tích Markdown như site (GFM). */
export function parseMarkdown(markdown: string): Root {
  return fromMarkdown(markdown, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] })
}

// ── Markdown → tài liệu ─────────────────────────────────────────────────

class Unsupported extends Error {
  constructor(readonly node: string) {
    super(node)
  }
}

function inlineToDoc(nodes: PhrasingContent[], marks: DocMark[] = []): DocInline[] {
  return nodes.flatMap((node): DocInline[] => {
    switch (node.type) {
      case "text": {
        // Xuống dòng mềm trong đoạn hiển thị như khoảng trắng (HTML) — giữ đúng nghĩa đó.
        const text = node.value.replace(/[ \t]*\n[ \t]*/g, " ")
        return text ? [marks.length ? { type: "text", text, marks } : { type: "text", text }] : []
      }
      case "strong":
        return inlineToDoc(node.children, addMark(marks, { type: "bold" }))
      case "emphasis":
        return inlineToDoc(node.children, addMark(marks, { type: "italic" }))
      case "link":
        return inlineToDoc(node.children, addMark(marks, { type: "link", attrs: { href: node.url, title: node.title ?? null } }))
      case "break":
        return [{ type: "hardBreak" }]
      default:
        throw new Unsupported(node.type)
    }
  })
}

function addMark(marks: DocMark[], mark: DocMark): DocMark[] {
  return marks.some((m) => m.type === mark.type) ? marks : [...marks, mark]
}

function blockToDoc(node: RootContent): DocBlock {
  switch (node.type) {
    case "paragraph": {
      const content = inlineToDoc(node.children)
      return content.length ? { type: "paragraph", content } : { type: "paragraph" }
    }
    case "heading": {
      const content = inlineToDoc(node.children)
      return { type: "heading", attrs: { level: node.depth }, ...(content.length ? { content } : {}) }
    }
    case "list": {
      const content = node.children.map(listItemToDoc)
      return node.ordered ? { type: "orderedList", attrs: { start: node.start ?? 1 }, content } : { type: "bulletList", content }
    }
    default:
      throw new Unsupported(node.type)
  }
}

function listItemToDoc(item: ListItem): DocListItem {
  if (item.checked !== null && item.checked !== undefined) throw new Unsupported("taskListItem")
  const content = item.children.map(blockToDoc)
  // Tiptap: mục danh sách mở đầu bằng một đoạn văn.
  if (content[0]?.type !== "paragraph") {
    if (content.length) throw new Unsupported(`listItem>${content[0].type}`)
    return { type: "listItem", content: [{ type: "paragraph" }] }
  }
  return { type: "listItem", content }
}

/** Markdown → tài liệu của trình soạn. Có định dạng trình soạn không có → `{ ok: false, unsupported }`. */
export function markdownToDoc(markdown: string): ParseResult {
  const root = parseMarkdown(markdown)
  const unsupported = new Set<string>()
  const content: DocBlock[] = []
  for (const node of root.children) {
    try {
      content.push(blockToDoc(node))
    } catch (error) {
      if (!(error instanceof Unsupported)) throw error
      unsupported.add(error.node)
    }
  }
  if (unsupported.size) return { ok: false, unsupported: [...unsupported] }
  return { ok: true, doc: { type: "doc", content: content.length ? content : [{ type: "paragraph" }] } }
}

// ── Tài liệu → Markdown ─────────────────────────────────────────────────

/** Thứ tự lồng mark khi ghi ra: liên kết ngoài cùng, rồi đậm, rồi nghiêng. */
const MARK_ORDER: DocMark["type"][] = ["link", "bold", "italic"]

const sameMark = (a: DocMark, b: DocMark) =>
  a.type === b.type && (a.type !== "link" || (b.type === "link" && a.attrs.href === b.attrs.href && (a.attrs.title ?? null) === (b.attrs.title ?? null)))

type PhrasingParent = { children: PhrasingContent[] }

function markNode(mark: DocMark): Strong | Emphasis | Link {
  if (mark.type === "bold") return { type: "strong", children: [] }
  if (mark.type === "italic") return { type: "emphasis", children: [] }
  return { type: "link", url: mark.attrs.href, title: mark.attrs.title ?? null, children: [] }
}

/** Dãy inline phẳng (text + marks) → cây phrasing của mdast, gộp các đoạn liền nhau cùng mark. */
function inlineToMdast(nodes: readonly DocInline[] | undefined): PhrasingContent[] {
  const root: PhrasingParent = { children: [] }
  // Ngăn xếp mark đang mở, song song với node mdast tương ứng.
  let open: { mark: DocMark; node: PhrasingParent }[] = []
  for (const node of nodes ?? []) {
    const marks =
      node.type === "text"
        ? [...(node.marks ?? [])].filter((m) => MARK_ORDER.includes(m.type)).sort((a, b) => MARK_ORDER.indexOf(a.type) - MARK_ORDER.indexOf(b.type))
        : // Xuống dòng cứng giữ các mark đang mở (không cắt đôi một đoạn in đậm).
          open.map((o) => o.mark)
    let keep = 0
    while (keep < open.length && keep < marks.length && sameMark(open[keep].mark, marks[keep])) keep++
    open = open.slice(0, keep)
    for (const mark of marks.slice(keep)) {
      const parent = open.at(-1)?.node ?? root
      const child = markNode(mark)
      parent.children.push(child)
      open.push({ mark, node: child })
    }
    const parent = open.at(-1)?.node ?? root
    if (node.type === "hardBreak") {
      parent.children.push({ type: "break" } satisfies Break)
      continue
    }
    const last = parent.children.at(-1)
    if (last?.type === "text") last.value += node.text
    else parent.children.push({ type: "text", value: node.text } satisfies Text)
  }
  return trimBreaks(root.children)
}

/** Bỏ xuống dòng cứng ở cuối đoạn (Markdown không ghi được, và không hiện gì). */
function trimBreaks(children: PhrasingContent[]): PhrasingContent[] {
  while (children.at(-1)?.type === "break") children.pop()
  return children
}

const hasText = (children: PhrasingContent[]) => children.some((c) => c.type !== "break")

function blockToMdast(block: DocBlock): RootContent | null {
  switch (block.type) {
    case "paragraph": {
      const children = inlineToMdast(block.content)
      return hasText(children) ? ({ type: "paragraph", children } satisfies Paragraph) : null
    }
    case "heading": {
      const children = inlineToMdast(block.content)
      const depth = Math.min(6, Math.max(1, block.attrs?.level ?? 2)) as Heading["depth"]
      return hasText(children) ? ({ type: "heading", depth, children } satisfies Heading) : null
    }
    case "bulletList":
    case "orderedList": {
      const items = block.content.map((item): ListItem => {
        const children = item.content.map(blockToMdast).filter((c): c is ListItem["children"][number] => c !== null)
        return { type: "listItem", spread: false, children }
      })
      const nonEmpty = items.filter((item) => item.children.length)
      if (!nonEmpty.length) return null
      return block.type === "orderedList"
        ? ({ type: "list", ordered: true, start: block.attrs?.start ?? 1, spread: false, children: nonEmpty } satisfies List)
        : ({ type: "list", ordered: false, spread: false, children: nonEmpty } satisfies List)
    }
    default:
      return null
  }
}

/** Tài liệu của trình soạn → Markdown (đoạn trống bị bỏ, không có dòng trống ở cuối). */
export function docToMarkdown(doc: EditorDoc): string {
  const root: Root = { type: "root", children: (doc.content ?? []).map(blockToMdast).filter((c): c is RootContent => c !== null) }
  return toMarkdown(root, {
    bullet: "-",
    emphasis: "*",
    strong: "*",
    listItemIndent: "one",
    extensions: [gfmToMarkdown()],
  }).trimEnd()
}

// ── So nghĩa (test) ─────────────────────────────────────────────────────

type Meaning = unknown

/**
 * "Nghĩa" của một đoạn Markdown khi site render: cây khối (đoạn, tiêu đề + cấp, danh sách + kiểu + số bắt
 * đầu, mục) với nội dung inline đã làm phẳng thành các đoạn chữ kèm tập mark, khoảng trắng gộp lại. Hai chuỗi
 * Markdown cùng nghĩa → cùng kết quả, dù khác cách viết (`*` / `-`, `__` / `**`, thứ tự lồng mark…).
 */
export function markdownMeaning(markdown: string): Meaning {
  const inline = (nodes: PhrasingContent[], marks: string[] = []): { text: string; marks: string }[] =>
    nodes.flatMap((node) => {
      if (node.type === "text") return [{ text: node.value, marks: [...marks].sort().join(",") }]
      if (node.type === "break") return [{ text: "\n", marks: "break" }]
      if (node.type === "strong") return inline(node.children, [...new Set([...marks, "strong"])])
      if (node.type === "emphasis") return inline(node.children, [...new Set([...marks, "emphasis"])])
      if (node.type === "link") return inline(node.children, [...new Set([...marks, `link:${node.url}`])])
      return [{ text: JSON.stringify(node), marks: "other" }]
    })
  const flatten = (nodes: PhrasingContent[]) => {
    const merged: { text: string; marks: string }[] = []
    for (const run of inline(nodes)) {
      const last = merged.at(-1)
      if (last && last.marks === run.marks && run.marks !== "break") last.text += run.text
      else merged.push({ ...run })
    }
    const runs = merged.map((run) => ({ ...run, text: run.marks === "break" ? run.text : run.text.replace(/\s+/g, " ") }))
    if (runs[0] && runs[0].marks !== "break") runs[0].text = runs[0].text.trimStart()
    const last = runs.at(-1)
    if (last && last.marks !== "break") last.text = last.text.trimEnd()
    return runs.filter((run) => run.text !== "")
  }
  const block = (node: RootContent): Meaning => {
    if (node.type === "paragraph") return { p: flatten(node.children) }
    if (node.type === "heading") return { h: node.depth, c: flatten(node.children) }
    if (node.type === "list") return { list: node.ordered ? `ol:${node.start ?? 1}` : "ul", items: node.children.map((item) => item.children.map(block)) }
    return { other: node.type }
  }
  return parseMarkdown(markdown).children.map(block)
}
