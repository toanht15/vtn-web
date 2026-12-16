"use client"

import { createContext, useContext, type ReactNode } from "react"

import type { SiteSettings } from "@/lib/types"

// Cấu hình dùng chung toàn site (menu, mạng xã hội, thông tin công ty) do server đọc qua
// getSiteSettings() (lib/content.ts) và app/layout.tsx đưa vào đây — cùng kiểu SearchIndexProvider.
// Header, footer và các trang đọc bằng useSiteSettings() thay vì import lib/site-data (#125).

const SiteSettingsContext = createContext<SiteSettings | null>(null)

export function SiteSettingsProvider({ settings, children }: { settings: SiteSettings; children: ReactNode }) {
  return <SiteSettingsContext.Provider value={settings}>{children}</SiteSettingsContext.Provider>
}

export function useSiteSettings(): SiteSettings {
  const settings = useContext(SiteSettingsContext)
  if (!settings) throw new Error("useSiteSettings cần <SiteSettingsProvider> (app/layout.tsx)")
  return settings
}
