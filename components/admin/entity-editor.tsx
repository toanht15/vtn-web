"use client"

import { useRouter } from "next/navigation"
import { type ReactNode, useEffect, useState } from "react"
import { toast } from "sonner"
import type { z } from "zod"

import { actionRedirectPath } from "@/lib/admin-kit/action-redirect"
import type { EditBase, EntityData } from "@/lib/admin-kit/publishing/types"
import { type DraftForm, useDraftForm } from "@/lib/admin-kit/publishing/use-draft-form"
import { PUBLISHING_MESSAGES } from "@/lib/admin-kit/publishing/messages"
import { isSignedOut } from "@/lib/admin-kit/signed-out"
import { ActionBar } from "@/lib/admin-kit/ui/action-bar"
import { ConflictDialog } from "@/lib/admin-kit/ui/conflict-dialog"
import { DeletedDialog } from "@/lib/admin-kit/ui/deleted-dialog"
import { type FormTab, FormTabs, firstTabWithError } from "@/lib/admin-kit/ui/form-tabs"
import { HistoryList } from "@/lib/admin-kit/ui/history-list"
import { LeaveGuard } from "@/lib/admin-kit/ui/leave-guard"
import { PreviewDialog } from "@/lib/admin-kit/ui/preview-dialog"
import { PublishDialog } from "@/lib/admin-kit/ui/publish-dialog"
import { SignedOutDialog } from "@/lib/admin-kit/ui/signed-out-dialog"
import type { EditState } from "@/lib/admin/edit-state"
import type { EntityType } from "@/lib/admin/entities"
import { formatAdminDateTime, formatAdminTime } from "@/lib/admin/format"
import { ADMIN_SIGN_IN_PATH, adminPreviewHref, editPath } from "@/lib/admin/paths"
import { deleteAction, publishAction, restoreAction, saveDraftAction } from "@/lib/admin/publishing-actions"

import type { AdminStatus } from "@/lib/admin/status"

import { type DangerAction, DangerZone } from "./danger-zone"
import { FormError } from "./form-field"
import { BackLink, PageTitle } from "./page-header"
import { StatusBadge } from "./status-badge"

// Trang sửa một mục theo docs/admin-ui.md §4–§6, dùng chung cho mọi loại mục có Nháp / Xuất bản:
// link về danh sách + tiêu đề + trạng thái, tab (kèm tab Lịch sử cuối cùng), ô Lưu nháp / Xem trước / Xuất bản,
// hộp xác nhận Xuất bản, hộp rời trang, hộp xung đột, Vùng nguy hiểm. Mỗi loại mục chỉ viết phần trường (`tabs`) — xem
// components/admin/category-form.tsx. Cách dùng: docs/admin.md → Màn nhập liệu.

export type EntityEditorProps<T extends EntityData> = {
  type: EntityType
  state: EditState<T>
  /** true khi mục chưa lưu lần nào (`<khu>/<id>?moi=1`): lần lưu / xuất bản đầu bỏ `?moi=1`, form giữ nguyên (#246). */
  isNew: boolean
  empty: T
  publishSchema: z.ZodType<T>
  /** Nhãn trường (hộp xác nhận Xuất bản liệt kê trường đổi bằng nhãn này). */
  fieldLabels: Record<keyof T & string, string>
  /** Khu chứa mục: breadcrumb, quay về sau khi Xoá. */
  section: { label: string; href: string }
  /** Tên mục từ giá trị đang sửa (tiêu đề trang). */
  title: (values: T) => string
  /** Tiêu đề khi mục mới chưa có tên, vd "Danh mục mới". */
  untitled: string
  tabs: (form: DraftForm<T>) => FormTab[]
  /** Vùng nguy hiểm (ẩn khi mục mới chưa lưu lần nào). */
  danger?: { label: string; consequence: (published: boolean) => string; inUse: (count: number) => string; deleted: string }
  /**
   * Xem trước (#163): trang của site hiện mục này (mở tab mới ở draftMode, dữ liệu nháp đã lưu). Loại mục
   * chưa hiện trên trang nào của site → `{ unavailable: "lý do" }`, nút mờ kèm lời giải thích.
   */
  preview: { path: (values: T) => string } | { unavailable: string }
  /** Ô "Khách đang thấy trên site" (LiveTile) dưới ô Xuất bản; trả null khi mục chưa lên site. */
  live?: (form: DraftForm<T>) => ReactNode
  /** Badge riêng của loại mục (vd Ngừng tuyển); trả null = badge chung (Nháp / Có thay đổi / Đã xuất bản). */
  badge?: (form: DraftForm<T>) => AdminStatus | null
  /**
   * Hành động thêm trong Vùng nguy hiểm, đứng trước Xoá (vd Ngừng tuyển của Khoá học — đổi giá trị trên form,
   * Xuất bản mới lên site).
   */
  dangerActions?: (form: DraftForm<T>) => DangerAction[]
}

export function EntityEditor<T extends EntityData>(props: EntityEditorProps<T>) {
  const { type, state, isNew, section } = props
  const router = useRouter()
  const target = (base: EditBase) => ({ type, id: state.id, ...base })
  const form = useDraftForm<T>({
    init: state,
    empty: props.empty,
    publishSchema: props.publishSchema,
    actions: {
      save: (data, base) => saveDraftAction(target(base), data),
      publish: (data, base) => publishAction(target(base), data),
      restore: (revisionId, base) => restoreAction(target(base), revisionId),
      isSignedOut: () => isSignedOut(window.location.href),
    },
  })
  const fieldTabs = props.tabs(form)
  const [activeTab, setActiveTab] = useState(fieldTabs[0].id)
  const tabs: FormTab[] = [
    ...fieldTabs,
    {
      id: "lich-su",
      label: "Lịch sử",
      content: (
        <HistoryList
          revisions={state.history}
          fieldLabels={props.fieldLabels}
          formatDateTime={(date) => formatAdminDateTime(date)}
          liveRevisionId={form.published ? form.token.revisionId : null}
          canRestoreLive={form.dirty || form.token.draftVersion !== null}
          dirty={form.dirty}
          pending={form.pending !== null}
          onRestore={async (revisionId) => {
            const result = await form.restoreRevision(revisionId)
            if (result.ok) setActiveTab(fieldTabs[0].id)
            return result
          }}
        />
      ),
    },
  ]
  const [dialog, setDialog] = useState<{ changed: string[]; created: boolean } | null>(null)
  const [leaving, setLeaving] = useState<"reload" | "list" | null>(null)
  const [focusError, setFocusError] = useState(0)
  const [askPreview, setAskPreview] = useState(false)

  // Sau khi báo lỗi: chuyển tới tab có lỗi (đã làm khi đặt lỗi) rồi đưa focus vào ô lỗi đầu tiên.
  useEffect(() => {
    if (!focusError) return
    const frame = requestAnimationFrame(() => {
      document.querySelector<HTMLElement>('main [aria-invalid="true"]')?.focus()
    })
    return () => cancelAnimationFrame(frame)
  }, [focusError])

  // Tải lại sau xung đột, về danh sách khi mục đã bị xoá: tắt chặn rời trang trước.
  useEffect(() => {
    if (leaving === "reload") window.location.reload()
    if (leaving === "list") window.location.assign(section.href)
  }, [leaving, section.href])

  function showErrors(errors: Record<string, string>) {
    const tab = firstTabWithError(tabs, errors)
    if (tab) setActiveTab(tab)
    setFocusError((n) => n + 1)
  }

  async function save(): Promise<boolean> {
    const result = await form.save()
    if (!result.ok && result.errors) showErrors(result.errors)
    if (result.ok && isNew) router.replace(editPath(section.href, state.id))
    return result.ok
  }

  function startPublish() {
    const prepared = form.preparePublish()
    if (!prepared.ok) return showErrors(prepared.errors)
    setDialog({ changed: prepared.changed.map((key) => props.fieldLabels[key] ?? key), created: prepared.created })
  }

  async function confirmPublish() {
    const result = await form.confirmPublish()
    setDialog(null)
    if (result.ok && isNew) router.replace(editPath(section.href, state.id))
    // Đọc lại trang ở server để tab Lịch sử có dòng mới (form giữ nguyên giá trị đang có).
    else if (result.ok) router.refresh()
    if (!result.ok && result.errors) showErrors(result.errors)
  }

  /** Mở trang của site ở draftMode trong tab mới. Còn thay đổi chưa lưu → hỏi lưu nháp trước. */
  function openPreview() {
    if (!("path" in props.preview)) return
    window.open(adminPreviewHref(props.preview.path(form.values)), "_blank", "noopener")
  }

  async function saveThenPreview() {
    const saved = await save()
    setAskPreview(false)
    if (saved) openPreview()
  }

  const name = props.title(form.values).trim() || props.untitled
  const savedOnce = form.published !== null || form.token.draftVersion !== null
  const danger = props.danger
  const dangerActions: DangerAction[] = [
    ...(props.dangerActions?.(form) ?? []),
    ...(danger && savedOnce
      ? [
          {
            label: danger.label,
            consequence: danger.consequence(form.published !== null),
            inUse: danger.inUse,
            run: async () => {
              try {
                const result = await deleteAction(target(form.base()))
                if (result.reason === "signed-out") {
                  form.showSignedOut()
                  return null
                }
                if (result.reason === "conflict" || result.reason === "deleted") form.refuse(result)
                return result
              } catch (error) {
                // Xoá xong: server đã chuyển về danh sách (chuyển trong app, không qua chặn rời trang).
                if (actionRedirectPath(error) === section.href) toast.success(danger.deleted)
                else if (await isSignedOut(window.location.href)) form.showSignedOut()
                return null
              }
            },
          },
        ]
      : []),
  ]

  return (
    <div className="mx-auto max-w-310">
      <header className="mb-3 px-1.5">
        <BackLink href={section.href}>{section.label}</BackLink>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <PageTitle>{name}</PageTitle>
          <StatusBadge status={props.badge?.(form) ?? form.badge} size="full" />
        </div>
      </header>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (form.canSave) void save()
        }}
      >
        <FormError message={form.errors[""] ?? (Object.keys(form.errors).length ? PUBLISHING_MESSAGES.errors.formHasErrors : undefined)} />
        <FormTabs
          tabs={tabs}
          active={activeTab}
          onChange={setActiveTab}
          errors={form.errors}
          aside={
            <div className="max-xl:contents xl:sticky xl:top-8 xl:space-y-5">
              <ActionBar
                status={form.status}
                formatTime={formatAdminTime}
                canSave={form.canSave}
                canPublish={form.canPublish}
                pending={form.pending}
                onSave={() => void save()}
                onPublish={startPublish}
                preview={
                  "path" in props.preview
                    ? { onClick: () => (form.dirty ? setAskPreview(true) : openPreview()) }
                    : { disabledReason: props.preview.unavailable }
                }
              />
              {props.live?.(form)}
            </div>
          }
        >
          {dangerActions.length && activeTab === tabs[0].id ? <DangerZone itemName={name} actions={dangerActions} /> : null}
        </FormTabs>
      </form>

      <PublishDialog
        open={dialog !== null}
        changed={dialog?.changed ?? []}
        created={dialog?.created ?? false}
        pending={form.pending === "publish"}
        onCancel={() => setDialog(null)}
        onConfirm={() => void confirmPublish()}
      />
      <PreviewDialog open={askPreview} pending={form.pending === "save"} onCancel={() => setAskPreview(false)} onConfirm={() => void saveThenPreview()} />
      <ConflictDialog conflict={form.conflict} formatTime={formatAdminTime} onStay={form.dismissConflict} onReload={() => setLeaving("reload")} />
      <DeletedDialog open={form.deleted} onStay={form.dismissDeleted} onLeave={() => setLeaving("list")} />
      <SignedOutDialog open={form.signedOut} signInHref={ADMIN_SIGN_IN_PATH} onClose={form.dismissSignedOut} />
      <LeaveGuard when={form.dirty && !leaving} onSave={save} />
    </div>
  )
}
