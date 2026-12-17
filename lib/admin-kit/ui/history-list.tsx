"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

import { PUBLISHING_MESSAGES as M } from "../publishing/messages"
import type { RevisionSummary } from "../publishing/types"

// Tab Lịch sử của trang sửa (docs/admin-ui.md §4, plan §7.2): mỗi lần Xuất bản một dòng — người · lúc ·
// các trường đổi — kèm nút Khôi phục. Khôi phục tạo nháp từ bản đó (hộp xác nhận trước), không lên site ngay.

export function HistoryList({
  revisions,
  fieldLabels,
  formatDateTime,
  liveRevisionId,
  canRestoreLive,
  dirty,
  pending,
  onRestore,
}: {
  revisions: readonly RevisionSummary[]
  /** Tên trường → nhãn hiển thị. */
  fieldLabels: Record<string, string>
  formatDateTime: (date: Date) => string
  /** Revision đang chạy trên site (mốc `revisionId` của form). */
  liveRevisionId: string | null
  /** Có nháp / thay đổi chưa lưu: khôi phục bản đang trên site = bỏ nháp, nên vẫn cho bấm. */
  canRestoreLive: boolean
  dirty: boolean
  pending: boolean
  onRestore: (revisionId: string) => Promise<{ ok: boolean }>
}) {
  const [asking, setAsking] = useState<RevisionSummary | null>(null)

  if (!revisions.length) return <p className="rounded-lg bg-white p-6 text-sm text-neutral-600 shadow-sm">{M.history.empty}</p>

  const who = (revision: RevisionSummary) => revision.publishedBy ?? M.history.unknownUser
  const changed = (revision: RevisionSummary) => revision.changedFields.map((field) => fieldLabels[field] ?? field).join(", ")

  return (
    <div className="rounded-lg bg-white shadow-sm">
      <p className="border-b border-neutral-200 px-4 py-3 text-xs text-neutral-500">{M.history.note}</p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{M.history.caption}</caption>
          <thead className="text-xs text-neutral-500">
            <tr>
              <th scope="col" className="px-4 py-2 font-medium">{M.history.columns.by}</th>
              <th scope="col" className="px-4 py-2 font-medium">{M.history.columns.at}</th>
              <th scope="col" className="px-4 py-2 font-medium">{M.history.columns.changed}</th>
              <th scope="col" className="px-4 py-2"><span className="sr-only">{M.history.restore}</span></th>
            </tr>
          </thead>
          <tbody>
            {revisions.map((revision) => {
              const live = revision.id === liveRevisionId
              return (
                <tr key={revision.id} className="border-t border-neutral-100">
                  <td className="px-4 py-3 text-vtn-ink">{who(revision)}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-vtn-ink">{formatDateTime(revision.publishedAt)}</td>
                  <td className="px-4 py-3 text-neutral-700">
                    {changed(revision)}
                    {live ? (
                      <span className="ml-2 inline-block rounded-full bg-vtn-secondary px-2 py-0.5 text-xs font-medium text-vtn-ink">
                        {M.history.live}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-2 text-right">
                    {!live || canRestoreLive ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={pending}
                        aria-label={`${M.history.restore} bản lúc ${formatDateTime(revision.publishedAt)}`}
                        onClick={() => setAsking(revision)}
                      >
                        {M.history.restore}
                      </Button>
                    ) : null}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <Dialog open={asking !== null} onOpenChange={(next) => (!next && !pending ? setAsking(null) : undefined)}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>{M.history.dialogTitle}</DialogTitle>
            <DialogDescription>{asking ? M.history.dialogBody(who(asking), formatDateTime(asking.publishedAt)) : null}</DialogDescription>
          </DialogHeader>
          {dirty ? <p className="text-sm text-vtn-accent-ink">{M.history.dialogDirty}</p> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAsking(null)} disabled={pending}>
              {M.history.cancel}
            </Button>
            <Button
              type="button"
              disabled={pending}
              onClick={async () => {
                if (!asking) return
                await onRestore(asking.id)
                setAsking(null)
              }}
            >
              {pending ? M.history.restoring : M.history.confirm}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

