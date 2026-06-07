"use client"

import { useRef } from "react"
import { X } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Markdown } from "@/components/site/markdown"
import { blogCategories } from "@/lib/site-data"
import type { BlogPost } from "@/lib/types"
import { useDialogFocus } from "@/components/site/use-dialog-focus"

type BlogPostModalProps = {
  post: BlogPost | null
  onClose: () => void
}

function formatDate(iso: string) {
  const [year, month, day] = iso.split("-")
  return `${day}/${month}/${year}`
}

export function BlogPostModal({ post, onClose }: BlogPostModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useDialogFocus<HTMLDivElement>(Boolean(post), onClose, {
    initialFocusRef: closeButtonRef,
  })

  if (!post) return null

  const categoryLabel = blogCategories.find((c) => c.id === post.categoryId)?.label

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm" onClick={onClose} />
      <div
        ref={dialogRef}
        className="surface-panel relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="blog-preview-title"
        tabIndex={-1}
      >
        <button
          ref={closeButtonRef}
          className="has-tooltip absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-vtn-purple/25 bg-white/90 text-vtn-purple transition hover:bg-vtn-lavender focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={onClose}
          aria-label="Đóng"
          title="Đóng bài viết"
          data-tooltip="Đóng bài viết"
        >
          <X className="h-4 w-4" />
        </button>

        <img src={post.image} alt={post.title} className="h-[200px] w-full shrink-0 object-cover" />

        <div className="overflow-y-auto p-6 pt-4">
          <div className="flex items-center gap-3">
            {categoryLabel && (
              <span className="rounded-full bg-vtn-purple px-3 py-1 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(30,64,175,.14)]">
                {categoryLabel}
              </span>
            )}
            <span className="text-xs font-bold text-vtn-dark/60">{formatDate(post.publishedAt)}</span>
          </div>

          <h2 id="blog-preview-title" className="mt-3 text-xl font-extrabold leading-tight text-vtn-dark">{post.title}</h2>

          <Markdown source={post.body} className="mt-4 text-sm leading-7 text-vtn-dark/80" />

          <div className="mt-6 text-right">
            <Button asChild className="rounded-full bg-vtn-purple text-white hover:bg-blue-800">
              <Link href={`/blog/${post.slug}`} onClick={onClose}>
                Đọc thêm
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
