"use client"

import { ChevronRight, X } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import type { BlogPost } from "@/lib/types"

type BlogPostModalProps = {
  post: BlogPost | null
  onClose: () => void
}

export function BlogPostModal({ post, onClose }: BlogPostModalProps) {
  if (!post) return null

  const paragraphs = post.body?.split("\n\n").filter(Boolean) ?? []

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-vtn-blue-ink/55 backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-vtn-border bg-white shadow-2xl">
        <button
          className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-lg border border-vtn-border bg-white text-vtn-blue hover:bg-vtn-blue-soft"
          onClick={onClose}
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="placeholder-block h-[200px] shrink-0" aria-hidden="true" />

        <div className="overflow-y-auto p-6 pt-4">
          <div className="flex items-center gap-3">
            {post.tag && (
              <span className="rounded-md bg-vtn-blue-soft px-3 py-1 text-[11px] font-black text-vtn-blue-ink">
                {post.tag}
              </span>
            )}
            <span className="text-xs font-bold text-vtn-muted">{post.meta}</span>
          </div>

          <h2 className="mt-3 text-xl font-black leading-tight text-vtn-blue-ink">{post.title}</h2>

          <div className="mt-4 space-y-3 text-sm leading-7 text-vtn-dark">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {post.slug && (
            <div className="mt-6 text-right">
              <Button asChild className="rounded-lg bg-vtn-blue text-white hover:bg-vtn-blue-ink">
                <Link href={`/blog/${post.slug}`} onClick={onClose}>
                  Đọc bài đầy đủ <ChevronRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
