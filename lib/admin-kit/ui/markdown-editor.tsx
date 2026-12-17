"use client"

import { type Editor, EditorContent, useEditor, useEditorState } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, type LucideIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

import { docToMarkdown, type EditorDoc, markdownToDoc } from "../markdown/convert"

// Trình soạn Markdown dùng chung (docs/admin-ui.md §4, D5): Tiptap, vào/ra là chuỗi Markdown đúng định dạng
// mà <Markdown> của site render (lib/admin-kit/markdown/convert.ts). Thanh công cụ: Đậm, Nghiêng, Tiêu đề,
// Danh sách, Danh sách số, Liên kết. Nội dung có định dạng ngoài danh sách đó (bảng, ảnh…) → ô Markdown thô,
// để không làm mất gì. Cách dùng: docs/admin.md → Trình soạn Markdown.

export type MarkdownEditorProps = {
  /** Chuỗi Markdown. */
  value: string
  onChange: (markdown: string) => void
  /** Tên trường, đọc cho trình đọc màn hình (nhãn hiện trên ô do nơi dùng vẽ). */
  label: string
  id?: string
  name?: string
  "aria-invalid"?: true
  "aria-describedby"?: string
  /** Chiều cao tối thiểu của vùng soạn (px). */
  minHeight?: number
}

/** Tiêu đề trong nội dung: cấp 2 và 3 (cấp 1 là tên trang). */
const HEADING_LEVELS = [2, 3] as const

const CONTENT_CLASS = cn(
  "px-3 py-2 text-sm text-vtn-ink focus-visible:outline-none",
  "[&_p]:my-2 [&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:mt-3 [&_h3]:mb-1 [&_h3]:text-base [&_h3]:font-bold",
  "[&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_li_p]:my-0.5",
  "[&_a]:font-medium [&_a]:text-vtn-primary [&_a]:underline [&_strong]:font-bold",
)

export function MarkdownEditor(props: MarkdownEditorProps) {
  // Nội dung lúc mở trang có định dạng trình soạn không có → sửa dạng Markdown thô.
  const [unsupported, setUnsupported] = useState(() => {
    const parsed = markdownToDoc(props.value)
    return parsed.ok ? null : parsed.unsupported
  })
  if (unsupported) return <RawMarkdown {...props} unsupported={unsupported} />
  return <RichMarkdown {...props} onUnsupported={setUnsupported} />
}

function RawMarkdown({ value, onChange, label, id, name, minHeight = 160, unsupported, ...aria }: MarkdownEditorProps & { unsupported: string[] }) {
  return (
    <div className="space-y-2">
      <p className="rounded-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-600">
        Nội dung có định dạng trình soạn chưa hỗ trợ ({unsupported.join(", ")}), nên sửa ở dạng Markdown để không mất gì.
      </p>
      <Textarea
        id={id}
        name={name}
        aria-label={label}
        {...aria}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="font-mono text-sm"
        style={{ minHeight }}
      />
    </div>
  )
}

function RichMarkdown({
  value,
  onChange,
  label,
  id,
  name,
  minHeight = 160,
  onUnsupported,
  ...aria
}: MarkdownEditorProps & { onUnsupported: (nodes: string[]) => void }) {
  // Chuỗi gần nhất trình soạn đã gửi ra: `value` khác chuỗi này = đổi từ bên ngoài (Khôi phục, tải lại nháp).
  const emitted = useRef(value)
  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  const editor = useEditor({
    // Next render ở server trước: tạo trình soạn sau khi hydrate.
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [...HEADING_LEVELS] },
        // Chỉ giữ những gì ghi ra Markdown được và site render được (convert.ts).
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        underline: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", HTMLAttributes: { rel: null, target: null } },
      }),
    ],
    content: initialDoc(value),
    editorProps: {
      attributes: {
        ...(id ? { id } : {}),
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
        ...(aria["aria-invalid"] ? { "aria-invalid": "true" } : {}),
        ...(aria["aria-describedby"] ? { "aria-describedby": aria["aria-describedby"] } : {}),
        class: CONTENT_CLASS,
        style: `min-height: ${minHeight}px`,
      },
    },
    onUpdate({ editor }) {
      const markdown = docToMarkdown(editor.getJSON() as EditorDoc)
      emitted.current = markdown
      onChangeRef.current(markdown)
    },
  })

  // aria-invalid / aria-describedby đổi theo lỗi Xuất bản.
  useEffect(() => {
    if (!editor) return
    editor.setOptions({
      editorProps: {
        ...editor.options.editorProps,
        attributes: {
          ...(editor.options.editorProps.attributes as Record<string, string>),
          "aria-invalid": aria["aria-invalid"] ? "true" : "false",
          "aria-describedby": aria["aria-describedby"] ?? "",
        },
      },
    })
  }, [editor, aria["aria-invalid"], aria["aria-describedby"]]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!editor || value === emitted.current) return
    emitted.current = value
    const parsed = markdownToDoc(value)
    if (parsed.ok) editor.commands.setContent(parsed.doc, { emitUpdate: false })
    else onUnsupported(parsed.unsupported)
  }, [editor, value, onUnsupported])

  return (
    <div
      className={cn(
        "rounded-md border bg-white shadow-xs focus-within:border-vtn-primary focus-within:ring-2 focus-within:ring-vtn-primary/30",
        aria["aria-invalid"] ? "border-vtn-accent-ink" : "border-neutral-300",
      )}
    >
      {name ? <input type="hidden" name={name} value={value} /> : null}
      <Toolbar editor={editor} label={label} />
      <EditorContent editor={editor} />
    </div>
  )
}

function initialDoc(markdown: string): EditorDoc {
  const parsed = markdownToDoc(markdown)
  return parsed.ok ? parsed.doc : { type: "doc", content: [{ type: "paragraph" }] }
}

function Toolbar({ editor, label }: { editor: Editor | null; label: string }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e
        ? {
            bold: e.isActive("bold"),
            italic: e.isActive("italic"),
            h2: e.isActive("heading", { level: 2 }),
            h3: e.isActive("heading", { level: 3 }),
            bulletList: e.isActive("bulletList"),
            orderedList: e.isActive("orderedList"),
            link: e.isActive("link"),
            href: (e.getAttributes("link").href as string | undefined) ?? "",
          }
        : null,
  })
  const [linkOpen, setLinkOpen] = useState(false)
  const [href, setHref] = useState("")

  const run = (fn: (chain: ReturnType<Editor["chain"]>) => ReturnType<Editor["chain"]>) => {
    if (editor) fn(editor.chain().focus()).run()
  }

  function applyLink() {
    const url = href.trim()
    run((c) => (url ? c.extendMarkRange("link").setLink({ href: url }) : c.extendMarkRange("link").unsetLink()))
    setLinkOpen(false)
  }

  const buttons: { key: string; icon: LucideIcon; title: string; active: boolean; onClick: () => void }[] = [
    { key: "bold", icon: Bold, title: "Đậm", active: Boolean(state?.bold), onClick: () => run((c) => c.toggleBold()) },
    { key: "italic", icon: Italic, title: "Nghiêng", active: Boolean(state?.italic), onClick: () => run((c) => c.toggleItalic()) },
    { key: "h2", icon: Heading2, title: "Tiêu đề", active: Boolean(state?.h2), onClick: () => run((c) => c.toggleHeading({ level: 2 })) },
    { key: "h3", icon: Heading3, title: "Tiêu đề nhỏ", active: Boolean(state?.h3), onClick: () => run((c) => c.toggleHeading({ level: 3 })) },
    { key: "ul", icon: List, title: "Danh sách", active: Boolean(state?.bulletList), onClick: () => run((c) => c.toggleBulletList()) },
    { key: "ol", icon: ListOrdered, title: "Danh sách số", active: Boolean(state?.orderedList), onClick: () => run((c) => c.toggleOrderedList()) },
    {
      key: "link",
      icon: Link2,
      title: "Liên kết",
      active: Boolean(state?.link),
      onClick: () => {
        setHref(state?.href ?? "")
        setLinkOpen((open) => !open)
      },
    },
  ]

  return (
    <div className="border-b border-neutral-200">
      <div role="toolbar" aria-label={`Định dạng ${label}`} className="flex flex-wrap gap-1 p-1">
        {buttons.map(({ key, icon: Icon, title, active, onClick }) => (
          <button
            key={key}
            type="button"
            title={title}
            aria-label={title}
            aria-pressed={active}
            disabled={!editor}
            onMouseDown={(event) => event.preventDefault()}
            onClick={onClick}
            className={cn(
              "flex size-9 items-center justify-center rounded-md text-neutral-700 hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary disabled:opacity-50",
              active && "bg-vtn-primary/10 text-vtn-primary",
            )}
          >
            <Icon aria-hidden className="size-4" />
          </button>
        ))}
      </div>
      {linkOpen ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-neutral-200 p-2">
          <Input
            autoFocus
            aria-label="Địa chỉ liên kết"
            placeholder="https://… hoặc /lien-he"
            value={href}
            onChange={(event) => setHref(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault()
                applyLink()
              }
              if (event.key === "Escape") setLinkOpen(false)
            }}
            className="h-9 max-w-sm flex-1"
          />
          <button type="button" onClick={applyLink} className="h-9 rounded-md bg-vtn-primary px-3 text-sm font-medium text-white hover:bg-vtn-primary/90">
            {href.trim() ? "Gắn liên kết" : "Bỏ liên kết"}
          </button>
          <button type="button" onClick={() => setLinkOpen(false)} className="h-9 rounded-md px-3 text-sm text-neutral-600 hover:bg-neutral-100">
            Huỷ
          </button>
        </div>
      ) : null}
    </div>
  )
}
