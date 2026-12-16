import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { UserEditor } from "@/components/admin/user-forms"
import { UserStatusBadge } from "@/components/admin/user-status-badge"
import { requirePermission } from "@/lib/admin/auth"
import { ADMIN_SECTIONS, editPath } from "@/lib/admin/paths"
import { getUser } from "@/lib/admin/users"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Người dùng" }

export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const me = await requirePermission("users.manage", editPath(ADMIN_SECTIONS.users, id))
  const user = await getUser(getContentDb(), id)
  if (!user) notFound()

  return (
    <div className="mx-auto max-w-4xl pb-12">
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500">
        <Link href={ADMIN_SECTIONS.users} className="hover:text-vtn-primary hover:underline">
          Người dùng
        </Link>
        <span aria-hidden> / </span>
        <span className="text-vtn-ink">{user.name}</span>
      </nav>
      <header className="mt-2 mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-black text-vtn-ink">{user.name}</h1>
        <UserStatusBadge status={user.status} />
      </header>
      <UserEditor
        user={{ id: user.id, name: user.name, email: user.email, role: user.role, status: user.status, createdAt: user.createdAt.toISOString() }}
        isSelf={user.id === me.id}
      />
    </div>
  )
}
