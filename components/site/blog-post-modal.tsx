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
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <button
          className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full border-2 border-vtn-blue text-vtn-blue hover:bg-vtn-blue/10"
          onClick={onClose}
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative h-[200px] shrink-0">
          <Image
            src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=700&q=80"
            alt={post.title}
            fill
            className="rounded-t-3xl object-cover"
            sizes="672px"
          />
        </div>

        <div className="overflow-y-auto p-6 pt-4">
          <div className="flex items-center gap-3">
            {post.tag && (
              <span className="rounded-full bg-vtn-blue px-3 py-1 text-[11px] font-black text-white">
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
              <Button asChild className="rounded-full bg-vtn-blue text-white hover:bg-[#4636e8]">
                <Link href={`/blog/${post.slug}`} onClick={onClose}>
                  Đọc thêm →
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
