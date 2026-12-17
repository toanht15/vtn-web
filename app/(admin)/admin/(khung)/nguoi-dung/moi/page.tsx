import type { Metadata } from "next"
import Link from "next/link"

import { InviteUserForm } from "@/components/admin/user-forms"
import { requirePermission } from "@/lib/admin/auth"
import { ADMIN_SECTIONS, newPath } from "@/lib/admin/paths"

export const metadata: Metadata = { title: "Mời người dùng" }

export default async function InviteUserPage() {
  await requirePermission("users.manage", newPath(ADMIN_SECTIONS.users))
  return (
    <div className="mx-auto max-w-4xl pb-12">
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500">
        <Link href={ADMIN_SECTIONS.users} className="hover:text-vtn-primary hover:underline">
          Người dùng
        </Link>
        <span aria-hidden> / </span>
        <span className="text-vtn-ink">Mời người dùng</span>
      </nav>
      <h1 className="mt-2 mb-6 text-2xl font-black text-vtn-ink">Mời người dùng</h1>
      <InviteUserForm />
    </div>
  )
}
