"use client"

import { X } from "lucide-react"
import Image from "next/image"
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
      <div className="absolute inset-0 bg-vtn-dark/55 backdrop-blur-sm" onClick={onClose} />
      <div className="modal-panel relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[10px] bg-white shadow-[0_24px_70px_rgba(15,23,42,.18)]">
        <button
          className="icon-button absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full border border-vtn-blue/30 bg-white/90 text-vtn-blue hover:bg-vtn-blue/10"
          onClick={onClose}
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="media-frame relative h-[220px] shrink-0 rounded-none">
          <Image
            src={`https://picsum.photos/seed/${post.slug ?? "modal-post"}/900/420`}
            alt={`Minh họa bài viết: ${post.title}`}
            fill
            sizes="(min-width: 768px) 640px, 100vw"
            className="media-img"
          />
        </div>

        <div className="overflow-y-auto p-6 pt-4">
          <div className="flex items-center gap-3">
            {post.tag && (
              <span className="rounded-full bg-vtn-soft px-3 py-1 text-[11px] font-black text-vtn-blue">
                {post.tag}
              </span>
            )}
            <span className="text-xs font-bold text-vtn-dark/60">{post.meta}</span>
          </div>

          <h2 className="mt-3 text-xl font-black leading-tight text-vtn-dark">{post.title}</h2>

          <div className="mt-4 space-y-3 text-sm leading-7 text-vtn-dark/80">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {post.slug && (
            <div className="mt-6 text-right">
              <Button asChild className="btn-red h-10 px-5">
                <Link href={`/blog/${post.slug}`} onClick={onClose}>
                  Đọc bài đầy đủ
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
