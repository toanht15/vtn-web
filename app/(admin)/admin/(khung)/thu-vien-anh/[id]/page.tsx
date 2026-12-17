import { AlertTriangle, Check } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { MediaAltForm, MediaDangerZone } from "@/components/admin/media-detail"
import { MediaPicture } from "@/components/site/media-picture"
import { formatSize, sizeWarning } from "@/lib/admin-kit/media/ratio"
import { requirePermission } from "@/lib/admin/auth"
import { formatAdminDateTime } from "@/lib/admin/format"
import { getMedia, mediaUsageList } from "@/lib/admin/media"
import { MEDIA_PRESETS } from "@/lib/admin/media-presets"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import { getContentDb } from "@/lib/db/server"
import { mediaUrl } from "@/lib/media"

export const metadata: Metadata = { title: "Ảnh · Thư viện ảnh" }

const kb = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`)

export default async function MediaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("content.edit")
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const db = getContentDb()
  const item = await getMedia(db, id)
  if (!item) notFound()
  const usages = await mediaUsageList(db, id)
  const variants = item.variants.slice().sort((a, b) => a.width - b.width || a.format.localeCompare(b.format))

  return (
    <div className="mx-auto max-w-4xl pb-12">
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-600">
        <Link href={ADMIN_SECTIONS.media} className="hover:text-vtn-primary hover:underline">
          Thư viện ảnh
        </Link>
        <span aria-hidden> / </span>
        <span className="text-vtn-ink">{item.filename}</span>
      </nav>
      <h1 className="mt-2 break-all text-2xl font-black text-vtn-ink">{item.filename}</h1>

      <div className="mt-6 overflow-hidden rounded-xl border border-neutral-200 bg-[repeating-conic-gradient(#f5f5f5_0_25%,#fff_0_50%)] bg-[length:16px_16px]">
        <MediaPicture image={item} alt={item.alt} sizes="(min-width: 1024px) 896px, 100vw" className="mx-auto max-h-[480px] w-auto" />
      </div>

      <section className="mt-6 grid gap-6 rounded-xl border border-neutral-200 bg-white p-6 md:grid-cols-2">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-neutral-500">Kích thước gốc</dt>
          <dd>{formatSize(item)}</dd>
          <dt className="text-neutral-500">File gốc</dt>
          <dd>
            {item.sourceFormat.toUpperCase()} · {kb(item.sourceBytes)}
          </dd>
          <dt className="text-neutral-500">Tải lên</dt>
          <dd>
            {item.uploadedByName ?? "Người dùng đã xoá"} · {formatAdminDateTime(item.createdAt)}
          </dd>
          <dt className="text-neutral-500">Các cỡ đã nén</dt>
          <dd>
            <ul className="space-y-0.5">
              {variants.map((v) => (
                <li key={v.key}>
                  <a href={mediaUrl(v.key)} target="_blank" rel="noreferrer" className="text-vtn-primary underline-offset-2 hover:underline">
                    {v.width} × {v.height} {v.format.toUpperCase()}
                  </a>{" "}
                  <span className="text-neutral-500">· {kb(v.bytes)}</span>
                </li>
              ))}
            </ul>
          </dd>
        </dl>
        <MediaAltForm id={item.id} alt={item.alt} />
      </section>

      <section aria-labelledby="media-sizes" className="mt-6 rounded-xl border border-neutral-200 bg-white p-6">
        <h2 id="media-sizes" className="text-base font-black">
          Hợp với chỗ nào
        </h2>
        <ul className="mt-3 space-y-2 text-sm">
          {MEDIA_PRESETS.map((preset) => {
            const warning = sizeWarning(item, preset)
            return (
              <li key={preset.slug} className="flex items-start gap-2">
                {warning ? (
                  <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0 text-vtn-accent-ink" />
                ) : (
                  <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-vtn-primary" />
                )}
                <span>
                  <span className="font-medium">
                    {preset.label} ({preset.width} × {preset.height})
                  </span>
                  {warning ? <span className="block text-xs text-vtn-accent-ink">{warning.message}</span> : <span className="text-neutral-500"> · đúng cỡ</span>}
                </span>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="media-usages" className="mt-6 rounded-xl border border-neutral-200 bg-white p-6">
        <h2 id="media-usages" className="text-base font-black">
          Đang dùng ở
        </h2>
        {usages.length ? (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
            {usages.map((usage) => (
              <li key={`${usage.label}${usage.href ?? ""}`}>
                {usage.href ? (
                  <Link href={usage.href} className="text-vtn-primary underline-offset-2 hover:underline">
                    {usage.label}
                  </Link>
                ) : (
                  usage.label
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-neutral-600">Chưa dùng ở đâu. Xoá được.</p>
        )}
      </section>

      <MediaDangerZone id={item.id} filename={item.filename} />
    </div>
  )
}
