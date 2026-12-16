import type { Metadata } from "next"

import { Card, CardContent } from "@/components/ui/card"
import { requireAdminUser } from "@/lib/admin/auth"
import { roleLabel } from "@/lib/admin/roles"

export const metadata: Metadata = { title: "Tổng quan" }

export default async function AdminHomePage() {
  const user = await requireAdminUser()
  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-3xl font-black text-vtn-primary">Tổng quan</h1>
      <Card>
        <CardContent className="space-y-2">
          <p className="text-lg font-semibold">Xin chào, {user.name}</p>
          <p className="text-muted-foreground">
            Bạn đang đăng nhập với vai trò {roleLabel(user.role)}. Các màn quản lý nội dung (Khoá học, Bài viết, Lớp học
            thực tế, Banner, Lead…) sẽ lần lượt xuất hiện ở menu bên trái.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
