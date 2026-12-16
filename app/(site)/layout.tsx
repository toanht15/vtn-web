import { SiteProviders } from "./site-providers"

// Layout của site công khai (nhóm route (site), plan §5). Trang quản trị ở app/(admin) có layout riêng,
// không mang theo context, popup và dữ liệu của site.
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteProviders>{children}</SiteProviders>
}
