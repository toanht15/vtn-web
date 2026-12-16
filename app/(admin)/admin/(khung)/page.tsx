import type { Metadata } from "next"

import { requireAdminUser } from "@/lib/admin/auth"
import { roleLabel } from "@/lib/admin/roles"

export const metadata: Metadata = { title: "Tổng quan" }

export default async function AdminHomePage() {
  const user = await requireAdminUser()
  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      <h1 className="text-2xl font-black text-vtn-ink">Tổng quan</h1>
      <div className="space-y-2 rounded-xl border border-neutral-200 bg-white p-6 text-sm">
        <p className="text-base font-medium">Xin chào, {user.name}</p>
        <p className="text-neutral-600">
          Bạn đang đăng nhập với vai trò {roleLabel(user.role)}. Các khu nhập liệu nằm ở menu bên trái; sửa xong bấm
          Xuất bản thì khách mới thấy.
        </p>
      </div>
    </div>
  )
}
