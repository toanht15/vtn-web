"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { PUBLISHING_MESSAGES as M } from "../publishing/messages"
import type { FormStatus } from "../publishing/use-draft-form"

// Thanh hành động cố định ở đáy vùng nội dung (docs/admin-ui.md §5): bên trái dòng trạng thái (chấm màu +
// đúng một trong 4 câu), bên phải Xem trước · Lưu nháp · Xuất bản.

const DOT: Record<NonNullable<FormStatus>["kind"], string> = {
  unsaved: "bg-vtn-accent",
  draft: "bg-vtn-primary",
  published: "bg-vtn-secondary ring-1 ring-vtn-ink/30",
  synced: "bg-vtn-secondary ring-1 ring-vtn-ink/30",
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
  return (
    <div
      role="region"
      aria-label="Lưu và xuất bản"
      className="sticky bottom-0 z-20 -mx-4 mt-auto border-t border-neutral-200 bg-white/90 px-4 py-3 backdrop-blur md:-mx-8 md:px-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex min-h-6 items-center gap-2 text-sm text-vtn-ink" aria-live="polite" data-testid="publishing-status">
          {status ? (
            <>
              <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", DOT[status.kind])} />
              {statusSentence(status, formatTime)}
            </>
          ) : null}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {preview ? (
            "onClick" in preview ? (
              <Button type="button" variant="ghost" onClick={preview.onClick}>
                {M.buttons.preview}
              </Button>
            ) : (
              <Button type="button" variant="ghost" disabled title={preview.disabledReason} aria-description={preview.disabledReason}>
                {M.buttons.preview}
              </Button>
            )
          ) : null}
          <Button type="button" variant="outline" disabled={!canSave} onClick={onSave}>
            {pending === "save" ? M.buttons.saving : M.buttons.save}
          </Button>
          <Button type="button" disabled={!canPublish} onClick={onPublish}>
            {pending === "publish" ? M.buttons.publishing : M.buttons.publish}
          </Button>
        </div>
      </div>
    </div>
  )
}
