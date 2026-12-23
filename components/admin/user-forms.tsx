"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useActionState, useEffect, useState, useTransition } from "react"
import { toast } from "sonner"

import { Button } from "@/lib/admin-kit/ui/button"
import { Input } from "@/lib/admin-kit/ui/input"
import { formatAdminDateTime } from "@/lib/admin/format"
import { ADMIN_SECTIONS, editPath } from "@/lib/admin/paths"
import { ROLE_LABELS, ROLES, type Role } from "@/lib/admin/roles"
import {
  changeRoleAction,
  inviteUserAction,
  type InviteState,
  resendInviteAction,
  setLockedAction,
  type UserActionResult,
} from "@/lib/admin/user-actions"
import type { UserStatus } from "@/lib/admin/user-status"

import { DangerZone } from "./danger-zone"
import { Field, FormCard, FormError } from "./form-field"
import { RadioCards } from "./radio-cards"

// Form của màn Người dùng (#160): mời người dùng; trang một người dùng (vai trò, gửi lại lời mời, Vùng nguy
// hiểm: khoá / mở khoá). Không có Nháp / Xuất bản — mỗi thay đổi có hiệu lực ngay, kèm toast.

const ROLE_HINTS: Record<Role, string> = {
  admin: "Làm được mọi việc, kể cả mời người dùng, đổi vai trò, khoá tài khoản.",
  editor: "Nhập liệu và xuất bản nội dung; không vào được màn Người dùng.",
}

const EMAIL_FAILED = "Đã tạo tài khoản nhưng chưa gửi được email mời. Mở trang người dùng và bấm Gửi lại lời mời."

const ROLE_OPTIONS = ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role], hint: ROLE_HINTS[role] }))

export function InviteUserForm() {
  const router = useRouter()
  const [state, action, pending] = useActionState<InviteState, FormData>(inviteUserAction, { status: "idle" })
  const [role, setRole] = useState<Role>("editor")
  const errors = state.status === "error" ? state.fieldErrors : {}
  const values = state.status === "error" ? state.values : undefined

  useEffect(() => {
    if (state.status !== "done") return
    if (state.emailSent) toast.success("Đã gửi lời mời. Người được mời đặt mật khẩu qua link trong email.")
    router.push(state.emailSent ? ADMIN_SECTIONS.users : editPath(ADMIN_SECTIONS.users, state.userId))
  }, [state, router])

  return (
    <form action={action} noValidate>
      {state.status === "done" && !state.emailSent ? <FormError message={EMAIL_FAILED} /> : null}
      <FormCard>
        <Field name="name" label="Tên hiển thị" error={errors.name} hint="Hiện ở lời mời và ở sidebar khi người này đăng nhập.">
          {(props) => <Input {...props} defaultValue={values?.name} maxLength={100} autoComplete="off" />}
        </Field>
        <Field name="email" label="Email" error={errors.email} hint="Link đặt mật khẩu gửi tới email này; người đó đăng nhập bằng email này.">
          {(props) => <Input {...props} type="email" defaultValue={values?.email} autoComplete="off" />}
        </Field>
        <RadioCards name="role" label="Vai trò" options={ROLE_OPTIONS} value={role} onChange={setRole} error={errors.role} />
      </FormCard>
      <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5 px-1.5">
        <p className="mr-auto text-sm text-ad-m">Link mời dùng được một lần, trong 7 ngày.</p>
        <Button asChild variant="outline">
          <Link href={ADMIN_SECTIONS.users}>Huỷ</Link>
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Đang gửi…" : "Gửi lời mời"}
        </Button>
      </div>
    </form>
  )
}

type EditorUser = { id: string; name: string; email: string; role: Role; status: UserStatus; createdAt: string }

export function UserEditor({ user, isSelf }: { user: EditorUser; isSelf: boolean }) {
  const router = useRouter()
  const [role, setRole] = useState<Role>(user.role)
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()

  async function apply(task: () => Promise<UserActionResult>, done: (result: Extract<UserActionResult, { ok: true }>) => string) {
    setError(undefined)
    const result = await task()
    if (!result.ok) {
      setError(result.error)
      return
    }
    toast.success(done(result))
    router.refresh()
  }
  const run = (...args: Parameters<typeof apply>) => startTransition(() => apply(...args))

  return (
    <div>
      <FormError message={error} />
      <FormCard>
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-ad-m">Email</dt>
            <dd className="wrap-anywhere">{user.email}</dd>
          </div>
          <div>
            <dt className="text-sm text-ad-m">Ngày tạo</dt>
            <dd>{formatAdminDateTime(new Date(user.createdAt))}</dd>
          </div>
        </dl>
        {isSelf ? (
          <p className="rounded-[18px] bg-ad-s2 px-4.5 py-4">
            Đây là tài khoản của bạn ({ROLE_LABELS[user.role]}). Bạn không tự đổi vai trò hay tự khoá được — nhờ một Quản trị
            viên khác.
          </p>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              run(() => changeRoleAction(user.id, role), () => `Đã đổi vai trò thành ${ROLE_LABELS[role]}.`)
            }}
            className="space-y-4"
          >
            <RadioCards name="role" label="Vai trò" options={ROLE_OPTIONS} value={role} onChange={setRole} disabled={pending} />
            <p className="text-sm text-ad-m">Đổi vai trò có hiệu lực ngay ở lần tải trang kế tiếp của người đó.</p>
            <Button type="submit" disabled={pending || role === user.role}>
              Lưu vai trò
            </Button>
          </form>
        )}
      </FormCard>

      {user.status === "invited" ? (
        <ActionTile
          title="Chưa đặt mật khẩu"
          text="Gửi lại lời mời thì link cũ hết dùng được; link mới dùng được trong 7 ngày."
          action="Gửi lại lời mời"
          disabled={pending}
          onClick={() =>
            run(
              () => resendInviteAction(user.id),
              (result) => (result.emailSent === false ? "Chưa gửi được email — thử lại sau." : `Đã gửi lại lời mời tới ${user.email}.`),
            )
          }
        />
      ) : null}

      {/* Mở khoá không phá gì nên không nằm trong Vùng nguy hiểm và không hỏi lại. */}
      {!isSelf && user.status === "locked" ? (
        <ActionTile
          title="Tài khoản đang bị khoá"
          text="Mở khoá thì người này đăng nhập lại được bằng mật khẩu cũ (hoặc dùng Quên mật khẩu)."
          action="Mở khoá tài khoản"
          disabled={pending}
          onClick={() => run(() => setLockedAction(user.id, false), () => "Đã mở khoá tài khoản.")}
        />
      ) : null}

      {!isSelf && user.status !== "locked" ? (
        <DangerZone
          itemName={user.name}
          action={{
            label: "Khoá tài khoản",
            consequence:
              "Người này bị đăng xuất ngay và không đăng nhập được nữa, tới khi được mở khoá. Link mời / đặt lại mật khẩu còn hạn cũng hết dùng được.",
            pendingLabel: "Đang khoá…",
            run: async () => {
              await apply(() => setLockedAction(user.id, true), () => "Đã khoá tài khoản.")
              return null
            },
          }}
        />
      ) : null}
    </div>
  )
}

/** Ô một việc làm được với tài khoản: tiêu đề, hậu quả, nút. */
function ActionTile({ title, text, action, disabled, onClick }: { title: string; text: string; action: string; disabled: boolean; onClick: () => void }) {
  return (
    <section className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-ad-s p-5 sm:p-7.5">
      <div className="max-w-xl flex-1 basis-72">
        <h2 className="text-[17px] font-black">{title}</h2>
        <p className="text-sm text-ad-m">{text}</p>
      </div>
      <Button type="button" variant="outline" disabled={disabled} onClick={onClick}>
        {action}
      </Button>
    </section>
  )
}
