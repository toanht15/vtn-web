import type { ReactNode } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

import { cn } from "@/lib/utils"

type MarkdownProps = {
  /** Chuỗi Markdown cần render. */
  source: string
  /** Class cho container — dùng để set màu/cỡ chữ/giãn dòng theo ngữ cảnh. */
  className?: string
}

const Heading2 = ({ children }: { children?: ReactNode }) => <h2 className="text-lg font-bold text-vtn-ink">{children}</h2>

/**
 * Render nội dung Markdown (course.instructors/info/syllabus, blog body).
 * Tailwind v4 không có @tailwindcss/typography nên style qua component map.
 * Giãn cách dọc lấy từ `space-y-*` trong `className` của container.
 */
export function Markdown({ source, className }: MarkdownProps) {
  return (
    <div className={cn("space-y-3", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <p>{children}</p>,
          strong: ({ children }) => <strong className="font-bold">{children}</strong>,
          ul: ({ children }) => <ul className="list-disc space-y-1 pl-5">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal space-y-1 pl-5">{children}</ol>,
          li: ({ children }) => <li>{children}</li>,
          a: ({ href, children }) => (
            <a href={href} className="tap-inline font-semibold text-vtn-primary underline">
              {children}
            </a>
          ),
          // Trang đã có <h1> riêng: dòng `# …` trong nội dung hạ xuống h2 (#226).
          h1: Heading2,
          h2: Heading2,
          h3: ({ children }) => <h3 className="text-base font-bold text-vtn-ink">{children}</h3>,
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  )
}
