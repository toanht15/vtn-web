// "Trang trước" ở /gioi-thieu (ABOUT-00, #212): chỉ lùi khi trang trước cũng thuộc site, còn lại về Trang chủ.
// `history.length` không dùng được: mục "tab mới" / about:blank / site khác cũng tính là một trang.

type SiteHistory = {
  /** Navigation API: có mục cùng origin đứng ngay trước không. `undefined` = trình duyệt chưa hỗ trợ. */
  canGoBack: boolean | undefined
  historyLength: number
  origin: string
  /** Đường dẫn đang xem. */
  pathname: string
  /** `document.referrer` của lần tải tài liệu. */
  referrer: string
  /** URL lúc tải tài liệu; khác trang đang xem = đã điều hướng trong site mà không tải lại. */
  loadedUrl: string | undefined
}

/** Không dùng `URL.canParse`: nhánh này chạy trên trình duyệt cũ, chưa có hàm đó. */
function parse(url: string | undefined): URL | null {
  try {
    return url ? new URL(url) : null
  } catch {
    return null
  }
}

export function previousPageIsOnSite(history: SiteHistory): boolean {
  if (history.canGoBack !== undefined) return history.canGoBack
  if (history.historyLength <= 1) return false
  const loaded = parse(history.loadedUrl)
  if (loaded && loaded.pathname !== history.pathname) return true
  return parse(history.referrer)?.origin === history.origin
}

/** Đọc trạng thái từ trình duyệt — chỉ gọi ở client. */
export function canGoBackOnSite(): boolean {
  const { navigation } = window as { navigation?: { canGoBack?: boolean } }
  return previousPageIsOnSite({
    canGoBack: navigation?.canGoBack,
    historyLength: window.history.length,
    origin: window.location.origin,
    pathname: window.location.pathname,
    referrer: document.referrer,
    loadedUrl: performance.getEntriesByType("navigation")[0]?.name,
  })
}
