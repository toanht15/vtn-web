import type { Metadata } from "next"

import { requireAdminUser } from "@/lib/admin/auth"
import { roleLabel } from "@/lib/admin/roles"

export const metadata: Metadata = { title: "Tổng quan" }

export default async function AdminHomePage({ searchParams }: { searchParams: Promise<{ "khong-du-quyen"?: string }> }) {
  const user = await requireAdminUser()
  // requirePermission() đưa người thiếu quyền về đây (lib/admin/auth.ts).
  const forbidden = Boolean((await searchParams)["khong-du-quyen"])
  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      <h1 className="text-2xl font-black text-vtn-ink">Tổng quan</h1>
      {forbidden ? (
        <p role="alert" className="rounded-lg border border-vtn-accent/40 bg-vtn-accent/5 px-4 py-3 text-sm font-medium text-vtn-accent-ink">
          Bạn không có quyền vào khu đó. Liên hệ Quản trị viên nếu bạn cần.
        </p>
      ) : null}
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
