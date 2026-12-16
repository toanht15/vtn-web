"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useActionState, useEffect, useState, useTransition } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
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

import { Field, FormCard, FormError } from "./form-field"

// Form của màn Người dùng (#160): mời người dùng; trang một người dùng (vai trò, gửi lại lời mời, Vùng nguy
// hiểm: khoá / mở khoá). Không có Nháp / Xuất bản — mỗi thay đổi có hiệu lực ngay, kèm toast.

const ROLE_HINTS: Record<Role, string> = {
  admin: "Làm được mọi việc, kể cả mời người dùng, đổi vai trò, khoá tài khoản.",
  editor: "Nhập liệu và xuất bản nội dung; không vào được màn Người dùng.",
}

const EMAIL_FAILED = "Đã tạo tài khoản nhưng chưa gửi được email mời. Mở trang người dùng và bấm Gửi lại lời mời."

function RoleRadios({ name, value, onChange, disabled }: { name: string; value: Role; onChange: (role: Role) => void; disabled?: boolean }) {
  return (
    <fieldset className="space-y-3" disabled={disabled}>
      <legend className="mb-1.5 text-sm font-medium text-vtn-ink">Vai trò</legend>
      {ROLES.map((role) => (
        <label key={role} className="flex cursor-pointer items-start gap-3">
          <input
            type="radio"
            name={name}
            value={role}
            checked={value === role}
            onChange={() => onChange(role)}
            className="mt-0.5 size-4 shrink-0 accent-vtn-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary focus-visible:ring-offset-2"
          />
          <span>
            <span className="block text-sm font-medium text-vtn-ink">{ROLE_LABELS[role]}</span>
            <span className="block text-xs text-neutral-500">{ROLE_HINTS[role]}</span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}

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
        <RoleRadios name="role" value={role} onChange={setRole} />
        {errors.role ? <p className="text-xs font-medium text-vtn-accent-ink">{errors.role}</p> : null}
      </FormCard>
      <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
        <p className="mr-auto text-xs text-neutral-500">Link mời dùng được một lần, trong 7 ngày.</p>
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
  const [confirmLock, setConfirmLock] = useState(false)
  const locked = user.status === "locked"

  function run(task: () => Promise<UserActionResult>, done: (result: Extract<UserActionResult, { ok: true }>) => string) {
    setError(undefined)
    startTransition(async () => {
      const result = await task()
      setConfirmLock(false)
      if (!result.ok) {
        setError(result.error)
        return
      }
      toast.success(done(result))
      router.refresh()
    })
  }

  return (
    <div>
      <FormError message={error} />
      <FormCard>
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-medium text-vtn-ink">Email</dt>
            <dd className="text-neutral-700">{user.email}</dd>
          </div>
          <div>
            <dt className="font-medium text-vtn-ink">Ngày tạo</dt>
            <dd className="text-neutral-700">{formatAdminDateTime(new Date(user.createdAt))}</dd>
          </div>
        </dl>
        {isSelf ? (
          <p className="rounded-lg bg-neutral-100 px-4 py-3 text-sm text-neutral-700">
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
            <RoleRadios name="role" value={role} onChange={setRole} disabled={pending} />
            <p className="text-xs text-neutral-500">Đổi vai trò có hiệu lực ngay ở lần tải trang kế tiếp của người đó.</p>
            <Button type="submit" variant="outline" disabled={pending || role === user.role}>
              Lưu vai trò
            </Button>
          </form>
        )}
      </FormCard>

      {user.status === "invited" ? (
        <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-6">
          <div className="max-w-xl text-sm">
            <h2 className="font-black text-vtn-ink">Chưa đặt mật khẩu</h2>
            <p className="text-neutral-600">Gửi lại lời mời thì link cũ hết dùng được; link mới dùng được trong 7 ngày.</p>
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() =>
              run(
                () => resendInviteAction(user.id),
                (result) => (result.emailSent === false ? "Chưa gửi được email — thử lại sau." : `Đã gửi lại lời mời tới ${user.email}.`),
              )
            }
          >
            Gửi lại lời mời
          </Button>
        </section>
      ) : null}

      {isSelf ? null : (
        <section aria-labelledby="danger-zone-title" className="mt-8 rounded-xl border border-vtn-accent/40 bg-white p-6">
          <h2 id="danger-zone-title" className="text-base font-black text-vtn-accent-ink">
            Vùng nguy hiểm
          </h2>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-xl text-sm text-neutral-600">
              {locked
                ? "Mở khoá thì người này đăng nhập lại được bằng mật khẩu cũ (hoặc dùng Quên mật khẩu)."
                : "Khoá thì người này bị đăng xuất ngay và không đăng nhập được nữa, tới khi được mở khoá."}
            </p>
            {locked ? (
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => run(() => setLockedAction(user.id, false), () => "Đã mở khoá tài khoản.")}
              >
                Mở khoá tài khoản
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                className="border-vtn-accent-ink text-vtn-accent-ink hover:bg-vtn-accent/5 hover:text-vtn-accent-ink"
                onClick={() => setConfirmLock(true)}
              >
                Khoá tài khoản
              </Button>
            )}
          </div>
          <Dialog open={confirmLock} onOpenChange={(open) => (!open && !pending ? setConfirmLock(false) : undefined)}>
            <DialogContent showCloseButton={false}>
              <DialogHeader>
                <DialogTitle>Khoá tài khoản “{user.name}”?</DialogTitle>
                <DialogDescription>
                  {user.name} bị đăng xuất ngay và không đăng nhập được nữa, tới khi được mở khoá. Link mời / đặt lại mật khẩu còn
                  hạn cũng hết dùng được.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirmLock(false)}>
                  Huỷ
                </Button>
                <Button
                  type="button"
                  disabled={pending}
                  className="bg-vtn-accent-ink text-white hover:bg-vtn-accent-ink/90"
                  onClick={() => run(() => setLockedAction(user.id, true), () => "Đã khoá tài khoản.")}
                >
                  {pending ? "Đang khoá…" : "Khoá tài khoản"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </section>
      )}
    </div>
  )
}
