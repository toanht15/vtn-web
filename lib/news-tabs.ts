import type { BlogPost } from "@/lib/types"

// Tabs của khối "Hôm nay có gì mới?" trên homepage (HOME-05) — xem CONTEXT.md.
// Hàm thuần, không phụ thuộc React/DOM.

export const ALL_NEWS_TAB_ID = "all"

export type NewsTab = { id: string; label: string }

/**
 * Danh sách tab được **liệt kê tường minh**, không sinh tự động từ
 * `blogCategories`: theo handoff v1.0 homepage cố tình KHÔNG có tab "Cộng đồng"
 * (bài cộng đồng vẫn hiện ở tab "Mới nhất" và lọc đầy đủ được ở trang /blog).
 * Đừng "sửa" thành vòng lặp qua toàn bộ category.
 */
export const HOME_NEWS_TABS: NewsTab[] = [
  { id: ALL_NEWS_TAB_ID, label: "Mới nhất" },
  { id: "su-kien", label: "Sự kiện" },
  { id: "uu-dai", label: "Ưu đãi" },
  { id: "tin-tuc", label: "Tin tức" },
]

/**
 * Bài hiển thị cho một tab, đã sắp xếp ngày đăng giảm dần.
 * Tab "Mới nhất" trả về **mọi** bài, kể cả Cộng đồng — category này không có
 * tab riêng nhưng bài của nó không bị ẩn khỏi homepage.
 */
export function filterPostsForTab<P extends Pick<BlogPost, "categoryId" | "publishedAt">>(tabId: string, posts: P[]): P[] {
  const sorted = [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  if (tabId === ALL_NEWS_TAB_ID) return sorted
  return sorted.filter((post) => post.categoryId === tabId)
}

/** Số thẻ tối đa mỗi tab của "Hôm nay có gì mới?" (HOME-05). */
export const HOME_NEWS_LIMIT = 6
/** Số ô "Ưu đãi hot, đăng ký ngay!" (HOME-06). */
export const HOME_HOT_OFFERS_LIMIT = 3

/** Ưu đãi hot của Trang chủ: bài `hotOffer`, theo thứ tự dữ liệu. */
export function homeHotOffers<P extends Pick<BlogPost, "hotOffer">>(posts: P[]): P[] {
  return posts.filter((post) => post.hotOffer).slice(0, HOME_HOT_OFFERS_LIMIT)
}

/**
 * Bài Trang chủ có thể hiện (seam dữ liệu ② · #125): 6 bài đầu của mỗi tab + các Ưu đãi hot.
 * Server chỉ gửi xuống trình duyệt tập này (kèm `body` cho Blog Preview Popup) thay vì cả blog.
 * Giữ nguyên thứ tự gốc nên lọc/sắp xếp lại trên tập con cho đúng kết quả như trên toàn bộ bài.
 */
export function homePosts<P extends Pick<BlogPost, "slug" | "categoryId" | "publishedAt" | "hotOffer">>(posts: P[]): P[] {
  const shown = new Set<string>()
  for (const tab of HOME_NEWS_TABS) {
    for (const post of filterPostsForTab(tab.id, posts).slice(0, HOME_NEWS_LIMIT)) shown.add(post.slug)
  }
  for (const post of homeHotOffers(posts)) shown.add(post.slug)
  return posts.filter((post) => shown.has(post.slug))
}
