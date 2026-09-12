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
export function filterPostsForTab(tabId: string, posts: BlogPost[]): BlogPost[] {
  const sorted = [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  if (tabId === ALL_NEWS_TAB_ID) return sorted
  return sorted.filter((post) => post.categoryId === tabId)
}
