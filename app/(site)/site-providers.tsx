import { ConsultModalProvider } from "@/components/site/consult-modal"
import { ChatModalProvider } from "@/components/site/chat-modal"
import { SearchIndexProvider } from "@/components/site/search-index"
import { SiteSettingsProvider } from "@/components/site/site-settings"
import { TurnstileProvider } from "@/components/site/turnstile"
import { PreviewBar } from "@/components/site/preview-bar"
import { getSiteSettings, isPreview } from "@/lib/content"
import { getSearchIndex } from "@/lib/search-index"
import { turnstileSiteKey } from "@/lib/turnstile-server"

/**
 * Context chung của site công khai (server component). Component client không import dữ liệu nội dung:
 * server đọc rồi truyền xuống (#124, #125) — cấu hình chung (header, footer) và chỉ mục rút gọn của Ô tìm
 * kiếm/Trợ lý đi qua context; popup Nhận tư vấn và Trợ lý mở được từ mọi trang. Sitekey Turnstile (#131)
 * đọc từ env lúc chạy — null = tắt. Đang Xem trước (draftMode, #163) → thanh "Đang xem bản nháp · Thoát".
 * Dùng ở app/(site)/layout.tsx và app/not-found.tsx (trang 404 nằm ngoài nhóm (site)). Nằm trong app/ vì
 * components/ không được đọc lib/content (Seam dữ liệu).
 */
export async function SiteProviders({ children }: { children: React.ReactNode }) {
  return (
    <SiteSettingsProvider settings={await getSiteSettings()}>
      <SearchIndexProvider index={await getSearchIndex()}>
        <TurnstileProvider siteKey={turnstileSiteKey()}>
          <ConsultModalProvider>
            <ChatModalProvider>
              {children}
              {(await isPreview()) ? <PreviewBar /> : null}
            </ChatModalProvider>
          </ConsultModalProvider>
        </TurnstileProvider>
      </SearchIndexProvider>
    </SiteSettingsProvider>
  )
}
