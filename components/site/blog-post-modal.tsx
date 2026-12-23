"use client"

import { useRef, useState } from "react"
import { X } from "lucide-react"
import Link from "next/link"

import { Markdown } from "@/components/site/markdown"
import { useDialogFocus } from "@/components/site/use-dialog-focus"
import { readingMinutes } from "@/lib/reading"
import type { BlogPost } from "@/lib/types"

// POPUP-BLOG · Blog Preview Popup (CONTEXT.md) — đọc bài ngay tại Trang chủ (HOME-05, HOME-06).
// Lượt xem cố tình không hiển thị (CONTEXT.md → BlogPost).

type BlogPostModalProps = {
  post: BlogPost | null
  /** Tên chuyên mục của bài (trang cha có sẵn danh sách chuyên mục). */
  categoryLabel?: string
  onClose: () => void
}

function formatDate(iso: string) {
  const [year, month, day] = iso.split("-")
  return `${day}/${month}/${year}`
}

/** `key`: mỗi lần mở một bài là một popup mới, thanh tiến độ đọc bắt đầu từ 0. */
export function BlogPostModal({ post, ...props }: BlogPostModalProps) {
  return post ? <BlogPostModalUI key={post.slug} post={post} {...props} /> : null
}

function BlogPostModalUI({ post, categoryLabel, onClose }: BlogPostModalProps & { post: BlogPost }) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const [progress, setProgress] = useState(0)
  const dialogRef = useDialogFocus<HTMLDivElement>(true, onClose, {
    initialFocusRef: closeButtonRef,
  })

  return (
    <div className="post-modal fixed inset-0 z-50 flex items-center justify-center p-4 max-[860px]:items-end max-[860px]:p-0">
      <div className="consult-modal-backdrop absolute inset-0 bg-black/55" onClick={onClose} />
      <div
        ref={dialogRef}
        className="post-modal-box relative flex max-h-[90vh] w-full max-w-[820px] flex-col overflow-hidden rounded-[25px] bg-white max-[860px]:max-h-[92dvh] max-[860px]:rounded-b-none"
        role="dialog"
        aria-modal="true"
        aria-labelledby="blog-preview-title"
        tabIndex={-1}
      >
        <div className="absolute inset-x-0 top-0 z-20 h-1 bg-vtn-primary/10" aria-hidden="true">
          <div className="h-full origin-left bg-vtn-primary" style={{ transform: `scaleX(${progress})` }} />
        </div>
        <button
          ref={closeButtonRef}
          className="absolute right-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-vtn-primary shadow transition hover:bg-vtn-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary"
          onClick={onClose}
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        <div
          className="overflow-y-auto overscroll-contain"
          onScroll={(event) => {
            const el = event.currentTarget
            setProgress(el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight))
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.image} alt={post.imageAlt ?? post.title} className="aspect-[16/9] w-full object-cover" />

          <div className="px-6 pb-10 pt-6 sm:px-10">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-vtn-ink/75">
              {categoryLabel ? (
                <span className="rounded-full bg-vtn-primary px-3 py-1 font-bold text-white">{categoryLabel}</span>
              ) : null}
              <span>{formatDate(post.publishedAt)}</span>
              <span>{readingMinutes(post.body)} phút đọc</span>
            </div>

            <h2 id="blog-preview-title" className="mt-4 text-[25px] font-bold leading-tight text-vtn-ink sm:text-[30px]">
              {post.title}
            </h2>

            <Markdown source={post.body} className="post-body mt-6" />

            <div className="mt-8">
              <Link
                href={`/blog/${post.slug}`}
                onClick={onClose}
                className="inline-flex h-[50px] items-center rounded-[26px] bg-vtn-primary px-8 text-[18px] font-black text-white transition hover:-translate-y-0.5 hover:brightness-[.92]"
              >
                Mở trang bài viết
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
