"use client"

import { X } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import type { BlogPost } from "@/lib/types"
import { newsImageUrls, newsPosts } from "@/lib/site-data"

type BlogPostModalProps = {
  post: BlogPost | null
  onClose: () => void
}

export function BlogPostModal({ post, onClose }: BlogPostModalProps) {
  if (!post) return null

  const paragraphs = post.body?.split("\n\n").filter(Boolean) ?? []
  const postIndex = Math.max(0, newsPosts.findIndex((item) => item.slug === post.slug))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-vtn-blue-deep/55 backdrop-blur-sm" onClick={onClose} />
      <div className="bezel relative max-h-[90vh] w-full max-w-2xl">
        <div className="bezel-core flex max-h-[calc(90vh-14px)] flex-col overflow-hidden">
          <button
            className="absolute right-5 top-5 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-vtn-blue motion-smooth hover:bg-vtn-blue hover:text-white"
            onClick={onClose}
            aria-label="Đóng"
          >
            <X className="h-4 w-4" strokeWidth={1.45} />
          </button>

        <Image
          src={newsImageUrls[postIndex % newsImageUrls.length]}
          alt={post.title}
          width={900}
          height={520}
          unoptimized
          className="h-[220px] w-full shrink-0 object-cover"
        />

        <div className="overflow-y-auto p-6 pt-4">
          <div className="flex items-center gap-3">
            {post.tag && (
              <span className="rounded-full bg-vtn-lime px-3 py-1 text-[11px] font-black text-vtn-dark">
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
              <Button asChild className="btn-blue h-auto">
                <Link href={`/blog/${post.slug}`} onClick={onClose}>
                  Đọc thêm →
                </Link>
              </Button>
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  )
}
