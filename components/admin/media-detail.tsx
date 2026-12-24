"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

import { Button } from "@/lib/admin-kit/ui/button"
import { actionRedirectPath } from "@/lib/admin-kit/action-redirect"
import { PUBLISHING_MESSAGES } from "@/lib/admin-kit/publishing/messages"
import { isSignedOut } from "@/lib/admin-kit/signed-out"
import { SignedOutDialog } from "@/lib/admin-kit/ui/signed-out-dialog"
import { Textarea } from "@/lib/admin-kit/ui/textarea"
import { deleteMediaAction, updateMediaAltAction } from "@/lib/admin/media-actions"
import { ADMIN_SECTIONS, ADMIN_SIGN_IN_PATH } from "@/lib/admin/paths"

import { DangerZone } from "./danger-zone"
import { Field } from "./form-field"

// Phần tương tác của trang chi tiết ảnh (#162): sửa alt mặc định, Vùng nguy hiểm (xoá ảnh).

export function MediaAltForm({ id, alt }: { id: string; alt: string }) {
  const router = useRouter()
  const [value, setValue] = useState(alt)
  const [saved, setSaved] = useState(alt)
  const [error, setError] = useState<string>()
  const [pending, setPending] = useState(false)
  const [signedOut, setSignedOut] = useState(false)

  // Không lưu được thì alt đang gõ vẫn còn và bấm lại được, dù mất mạng hay hết phiên (#249).
  async function save() {
    setPending(true)
    setError(undefined)
    try {
      const result = await updateMediaAltAction(id, value)
      if (result.ok) {
        setSaved(value.trim())
        toast.success("Đã lưu alt mặc định.")
        router.refresh()
      } else if (result.reason === "signed-out") setSignedOut(true)
      else setError(result.message)
    } catch (error) {
      // Mất quyền: server đang chuyển trang, không phải lỗi mạng.
      if (actionRedirectPath(error) !== null) return
      if (await isSignedOut(window.location.href)) setSignedOut(true)
      else setError(PUBLISHING_MESSAGES.errors.network)
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        void save()
      }}
    >
      <Field
        name="alt"
        label="Alt mặc định"
        error={error}
        hint="Điền sẵn khi chọn ảnh này ở các màn khác; mỗi nơi dùng vẫn sửa được alt riêng. Ảnh có chữ thì alt ghi đúng chữ trong ảnh."
      >
        {/* Ô nhiều dòng để đọc được cả câu, nhưng alt là một dòng: xuống dòng thành dấu cách. */}
        {(props) => <Textarea {...props} value={value} maxLength={300} onChange={(event) => setValue(event.target.value.replace(/\n/g, " "))} />}
      </Field>
      <Button type="submit" disabled={pending || value.trim() === saved}>
        {pending ? "Đang lưu…" : "Lưu alt"}
      </Button>
      <SignedOutDialog open={signedOut} signInHref={ADMIN_SIGN_IN_PATH} onClose={() => setSignedOut(false)} />
    </form>
  )
}

export function MediaDangerZone({ id, filename }: { id: string; filename: string }) {
  return (
    <DangerZone
      itemName={filename}
      action={{
        label: "Xoá ảnh",
        consequence: "Xoá ảnh khỏi thư viện và xoá mọi cỡ đã nén. Không khôi phục được.",
        inUse: (count) => `Ảnh đang được dùng ở ${count} nơi. Bỏ ảnh khỏi các nơi này (rồi Xuất bản) trước khi xoá:`,
        run: async () => {
          try {
            return await deleteMediaAction(id)
          } catch (error) {
            // Xoá xong: server đã chuyển về Thư viện ảnh.
            if (actionRedirectPath(error) === ADMIN_SECTIONS.media) toast.success("Đã xoá ảnh.")
            return null
          }
        },
      }}
    />
  )
}
