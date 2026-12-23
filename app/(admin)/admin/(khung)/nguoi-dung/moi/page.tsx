import type { Metadata } from "next"

import { InviteUserForm } from "@/components/admin/user-forms"
import { BackLink, PageTitle } from "@/components/admin/page-header"
import { requirePermission } from "@/lib/admin/auth"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"

export const metadata: Metadata = { title: "Mời người dùng" }

export default async function InviteUserPage() {
  await requirePermission("users.manage")
  return (
    <div className="mx-auto max-w-4xl">
      <header className="mb-4 px-1.5">
        <BackLink href={ADMIN_SECTIONS.users}>Người dùng</BackLink>
        <PageTitle>Mời người dùng</PageTitle>
      </header>
      <InviteUserForm />
    </div>
  )
}
