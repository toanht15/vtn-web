import { AlertTriangle, Check } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { ReactNode } from "react"

import { FormCard } from "@/components/admin/form-field"
import { LinkPending } from "@/components/admin/link-pending"
import { MediaAltForm, MediaDangerZone } from "@/components/admin/media-detail"
import { BackLink, PageTitle } from "@/components/admin/page-header"
import { MediaPicture } from "@/components/site/media-picture"
import { formatSize, sizeWarning } from "@/lib/admin-kit/media/ratio"
import { StatusDot } from "@/lib/admin-kit/ui/status-dot"
import { requirePermission } from "@/lib/admin/auth"
import { formatAdminDateTime } from "@/lib/admin/format"
import { getMedia, mediaUsageList } from "@/lib/admin/media"
import { MEDIA_PRESETS } from "@/lib/admin/media-presets"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import { getContentDb } from "@/lib/db/server"
import { mediaUrl } from "@/lib/media"
import { cn } from "@/lib/utils"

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
    <div className="mx-auto max-w-310">
      <header className="mb-4 px-1.5">
        <BackLink href={ADMIN_SECTIONS.media}>Thư viện ảnh</BackLink>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <PageTitle className="wrap-anywhere">{item.filename}</PageTitle>
          {item.alt ? null : <StatusDot tone="alert">Thiếu mô tả</StatusDot>}
        </div>
      </header>

      {/* Màn hẹp: ảnh → mô tả, nơi dùng → cỡ, xoá. Từ 1024px ô giữa thành cột phải, trải suốt hai hàng. */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-[auto_1fr]">
        <div className="rounded-3xl bg-ad-s p-3.5">
          <div className="overflow-hidden rounded-2xl bg-[repeating-conic-gradient(var(--ad-ln)_0_25%,var(--ad-s)_0_50%)] bg-[length:16px_16px]">
            <MediaPicture image={item} alt={item.alt} sizes="(min-width: 1024px) 720px, 100vw" className="mx-auto max-h-[560px] w-auto" />
          </div>
        </div>

        <div className="space-y-5 lg:row-span-2">
          <FormCard>
            <MediaAltForm id={item.id} alt={item.alt} />
          </FormCard>

          <Tile id="media-usages" title="Đang dùng ở">
            {usages.length ? (
              <ul className="divide-y divide-ad-ln">
                {usages.map((usage) => (
                  <li key={`${usage.label}${usage.href ?? ""}`}>
                    {usage.href ? (
                      <Link href={usage.href} className="relative flex min-h-11 items-center rounded-lg py-2 font-medium text-ad-a hover:underline">
                        {usage.label}
                        <LinkPending />
                      </Link>
                    ) : (
                      <span className="flex min-h-11 items-center py-2">{usage.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-ad-m">Chưa dùng ở đâu. Xoá được.</p>
            )}
          </Tile>

          <Tile id="media-info" title="Thông tin">
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2">
              <dt className="text-ad-m">Kích thước gốc</dt>
              <dd>{formatSize(item)}</dd>
              <dt className="text-ad-m">File gốc</dt>
              <dd>
                {item.sourceFormat.toUpperCase()} · {kb(item.sourceBytes)}
              </dd>
              <dt className="text-ad-m">Tải lên</dt>
              <dd>
                {item.uploadedByName ?? "Người dùng đã xoá"} · {formatAdminDateTime(item.createdAt)}
              </dd>
              <dt className="text-ad-m max-lg:pt-3">Các cỡ đã nén</dt>
              <dd>
                <ul>
                  {variants.map((v) => (
                    <li key={v.key}>
                      <a href={mediaUrl(v.key)} target="_blank" rel="noreferrer" className="inline-block text-ad-a hover:underline max-lg:py-3">
                        {v.width} × {v.height} {v.format.toUpperCase()}
                      </a>{" "}
                      <span className="text-ad-m">· {kb(v.bytes)}</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </dl>
          </Tile>
        </div>

        <div>
          <Tile id="media-sizes" title="Hợp với chỗ nào">
            <ul className="space-y-3">
              {MEDIA_PRESETS.map((preset) => {
                const warning = sizeWarning(item, preset)
                const Icon = warning ? AlertTriangle : Check
                return (
                  <li key={preset.slug} className="flex items-start gap-2.5">
                    <Icon aria-hidden className={cn("mt-0.5 size-4.5 shrink-0", warning ? "text-ad-red" : "text-ad-a")} />
                    <span>
                      <span className="font-medium">
                        {preset.label} ({preset.width} × {preset.height})
                      </span>
                      {warning ? <span className="block text-sm text-ad-m">{warning.message}</span> : <span className="text-ad-m"> · đúng cỡ</span>}
                    </span>
                  </li>
                )
              })}
            </ul>
          </Tile>
          <MediaDangerZone id={item.id} filename={item.filename} />
        </div>
      </div>
    </div>
  )
}

function Tile({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-3xl bg-ad-s p-5 sm:p-7.5">
      <h2 id={id} className="mb-3 text-[17px] font-black">
        {title}
      </h2>
      {children}
    </section>
  )
}
