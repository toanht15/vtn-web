import type { AdminUser } from "@/lib/admin/auth"
import type { LeadPulse } from "@/lib/admin/leads"

import { AdminPhoneNav } from "./admin-phone-nav"
import { AdminSidebar } from "./admin-sidebar"
import { AdminThemeRoot } from "./admin-theme"
import { AdminToaster } from "./admin-toaster"
import { LeadPulseProvider } from "./lead-pulse"
import { PageContent } from "./link-pending"

/**
 * Khung các màn admin sau khi đăng nhập (docs/admin-ui.md §1): menu trái từ 1024px, thanh dưới đáy ở màn hẹp hơn.
 * `--ad-bottom` = chiều cao thanh dưới đáy; thứ gì dính ở đáy (thanh Lưu / Xuất bản) phải cộng nó vào.
 */
export function AdminShell({ user, pulse, children }: { user: AdminUser; pulse: LeadPulse | null; children: React.ReactNode }) {
  return (
    <AdminThemeRoot theme={user.theme} className="min-h-dvh text-[15px] leading-normal [--ad-bottom:calc(66px+env(safe-area-inset-bottom))] lg:flex lg:[--ad-bottom:0px]">
      <a
        href="#noi-dung"
        className="fixed top-3 left-3 z-50 -translate-y-20 rounded-full bg-ad-p px-5 py-3 font-bold text-ad-pt transition-transform duration-150 focus:translate-y-0"
      >
        Tới nội dung chính
      </a>
      <LeadPulseProvider pulse={pulse}>
        <AdminSidebar user={user} />
        <main id="noi-dung" tabIndex={-1} className="min-w-0 flex-1 px-4 pt-6 pb-[calc(var(--ad-bottom)+2rem)] lg:pr-7 lg:pl-6 lg:pt-8">
          <PageContent>{children}</PageContent>
        </main>
        <AdminPhoneNav user={{ name: user.name, role: user.role }} />
      </LeadPulseProvider>
      <AdminToaster />
    </AdminThemeRoot>
  )
}
