"use client"

import { Eye } from "lucide-react"

import { Button } from "@/lib/admin-kit/ui/button"
import { Dot, type StatusTone } from "@/lib/admin-kit/ui/status-dot"

import { PUBLISHING_MESSAGES as M } from "../publishing/messages"
import type { FormStatus } from "../publishing/use-draft-form"

// Ô "Lưu và xuất bản" (docs/admin-ui.md §5): dòng trạng thái (chấm + đúng một trong 4 câu) rồi Xuất bản · Lưu nháp ·
// Xem trước. Từ 1280px là ô đầu cột phải; màn hẹp hơn là thanh dính ở đáy, luôn trong tầm tay.

const TONES: Record<NonNullable<FormStatus>["kind"], StatusTone> = {
  unsaved: "alert",
  draft: "active",
  published: "done",
  synced: "done",
}

export function statusSentence(status: NonNullable<FormStatus>, formatTime: (date: Date) => string): string {
  switch (status.kind) {
    case "unsaved":
      return M.status.unsaved
    case "draft":
      return M.status.draft(formatTime(status.savedAt))
    case "published":
      return M.status.published
    case "synced":
      return M.status.synced
  }
}

export function ActionBar({
  status,
  formatTime,
  canSave,
  canPublish,
  pending,
  onSave,
  onPublish,
  preview,
}: {
  status: FormStatus
  formatTime: (date: Date) => string
  canSave: boolean
  canPublish: boolean
  pending: "save" | "publish" | "restore" | null
  onSave: () => void
  onPublish: () => void
  /** Xem trước: `onClick` (mở tab mới); loại mục không có trang nào trên site thì nút mờ kèm lời giải thích. */
  preview?: { onClick: () => void } | { disabledReason: string }
}) {
  const disabledReason = preview && "disabledReason" in preview ? preview.disabledReason : undefined
  return (
    <div
      role="region"
      aria-label="Lưu và xuất bản"
      className="max-xl:mt-5 max-xl:sticky max-xl:bottom-[calc(var(--ad-bottom)+8px)] max-xl:z-20 max-xl:rounded-3xl max-xl:border max-xl:border-ad-ln max-xl:bg-ad-s max-xl:p-3 max-xl:shadow-ad-pop xl:rounded-3xl xl:bg-ad-s xl:p-6"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
        <p
          className="flex min-h-6 items-start gap-2.5 leading-snug font-bold max-xl:flex-1 max-xl:basis-64 max-xl:px-2 max-xl:text-sm empty:-mb-2.5 empty:min-h-0 xl:w-full xl:not-empty:pb-2"
          aria-live="polite"
          data-testid="publishing-status"
        >
          {status ? (
            <>
              <Dot tone={TONES[status.kind]} className="mt-1.5 max-xl:mt-1" />
              <span>{statusSentence(status, formatTime)}</span>
            </>
          ) : null}
        </p>
        <div className="grid grid-cols-2 gap-2.5 max-xl:flex max-xl:flex-1 max-xl:flex-row-reverse max-xl:gap-2 sm:max-xl:flex-none xl:w-full">
          <Button
            type="button"
            disabled={!canPublish}
            onClick={onPublish}
            className="max-xl:flex-1 max-xl:px-4 xl:col-span-2 xl:h-13 xl:text-[17px]"
          >
            {pending === "publish" ? M.buttons.publishing : M.buttons.publish}
          </Button>
          <Button type="button" variant="outline" disabled={!canSave} onClick={onSave} className="px-3 max-xl:flex-1">
            {pending === "save" ? M.buttons.saving : M.buttons.save}
          </Button>
          {preview ? (
            <Button
              type="button"
              variant="outline"
              className="px-3 max-sm:size-11 max-sm:px-0"
              disabled={disabledReason !== undefined}
              title={disabledReason}
              aria-description={disabledReason}
              onClick={"onClick" in preview ? preview.onClick : undefined}
            >
              <Eye aria-hidden />
              <span className="max-sm:sr-only">{M.buttons.preview}</span>
            </Button>
          ) : null}
        </div>
        {disabledReason ? <p className="text-sm text-ad-m max-xl:sr-only">{disabledReason}</p> : null}
      </div>
    </div>
  )
}
