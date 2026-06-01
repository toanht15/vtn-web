"use client"

import { useEffect } from "react"
import { X } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import type { BlogPost } from "@/lib/types"

type BlogPostModalProps = {
  post: BlogPost | null
  onClose: () => void
}

export function BlogPostModal({ post, onClose }: BlogPostModalProps) {
  useEffect(() => {
    if (!post) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose, post])

  if (!post) return null

  const paragraphs = post.body?.split("\n\n").filter(Boolean) ?? []

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="blog-modal-title"
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="surface-card relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden bg-white shadow-2xl">
        <button
          className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white/90 text-slate-500 transition hover:border-vtn-purple/40 hover:text-vtn-purple"
          onClick={onClose}
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        {post.image ? (
          <img src={post.image.src} alt={post.image.alt} className="h-[220px] shrink-0 object-cover" />
        ) : (
          <div className="placeholder-block h-[220px] shrink-0" />
        )}

        <div className="overflow-y-auto p-6 pt-4">
          <div className="flex items-center gap-3">
            {post.tag && (
              <span className="rounded-full bg-lime-100 px-3 py-1 text-[11px] font-black text-vtn-purple">
                {post.tag}
              </span>
            )}
            <span className="text-xs font-bold text-vtn-purple">{post.meta}</span>
          </div>

          <h2 id="blog-modal-title" className="mt-3 text-2xl font-black leading-tight text-slate-950">{post.title}</h2>

          <div className="mt-4 space-y-3 text-sm leading-7 text-slate-700">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {post.slug && (
            <div className="mt-6 text-right">
              <Button asChild className="btn-primary h-auto">
                <Link href={`/blog/${post.slug}`} onClick={onClose}>
                  Đọc thêm
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
