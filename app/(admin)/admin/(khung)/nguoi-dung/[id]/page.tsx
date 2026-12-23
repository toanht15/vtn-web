import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { UserEditor } from "@/components/admin/user-forms"
import { UserStatusBadge } from "@/components/admin/user-status-badge"
import { BackLink, PageTitle } from "@/components/admin/page-header"
import { requirePermission } from "@/lib/admin/auth"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import { getUser } from "@/lib/admin/users"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Người dùng" }

export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const me = await requirePermission("users.manage")
  const user = await getUser(getContentDb(), id)
  if (!user) notFound()

  return (
    <div className="mx-auto max-w-4xl">
      <BackLink href={ADMIN_SECTIONS.users}>Người dùng</BackLink>
      <header className="mt-2 mb-6 flex flex-wrap items-center gap-3">
        <PageTitle>{user.name}</PageTitle>
        <UserStatusBadge status={user.status} />
      </header>
      <UserEditor
        user={{ id: user.id, name: user.name, email: user.email, role: user.role, status: user.status, createdAt: user.createdAt.toISOString() }}
        isSelf={user.id === me.id}
      />
    </div>
  )
}
