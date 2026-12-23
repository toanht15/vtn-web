"use client"

import { useState } from "react"

import { Button } from "@/lib/admin-kit/ui/button"
import { StatusDot } from "@/lib/admin-kit/ui/status-dot"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/lib/admin-kit/ui/dialog"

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

  if (!revisions.length) return <p className="rounded-3xl bg-ad-s px-6 py-12 text-center text-ad-m">{M.history.empty}</p>

  const who = (revision: RevisionSummary) => revision.publishedBy ?? M.history.unknownUser
  const changed = (revision: RevisionSummary) => revision.changedFields.map((field) => fieldLabels[field] ?? field).join(", ")

  return (
    <div className="rounded-3xl bg-ad-s px-1 pb-1">
      <p className="px-5 pt-5 pb-2 text-sm text-ad-m">{M.history.note}</p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-[15px]">
          <caption className="sr-only">{M.history.caption}</caption>
          <thead className="text-sm text-ad-m">
            <tr>
              <th scope="col" className="px-5 py-2.5 font-medium">{M.history.columns.by}</th>
              <th scope="col" className="px-5 py-2.5 font-medium">{M.history.columns.at}</th>
              <th scope="col" className="px-5 py-2.5 font-medium">{M.history.columns.changed}</th>
              <th scope="col" className="px-5 py-2.5"><span className="sr-only">{M.history.restore}</span></th>
            </tr>
          </thead>
          <tbody>
            {revisions.map((revision) => {
              const live = revision.id === liveRevisionId
              return (
                <tr key={revision.id} className="border-t border-ad-ln">
                  <td className="px-5 py-3.5 text-ad-t">{who(revision)}</td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-ad-t">{formatDateTime(revision.publishedAt)}</td>
                  <td className="px-5 py-3.5 text-ad-t">
                    {changed(revision)}
                    {live ? (
                      <StatusDot tone="done" className="ml-3">{M.history.live}</StatusDot>
                    ) : null}
                  </td>
                  <td className="px-5 py-2.5 text-right">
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
          {dirty ? <p className="text-sm text-ad-red">{M.history.dialogDirty}</p> : null}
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

