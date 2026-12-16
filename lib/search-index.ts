import "server-only"

import { blogCategories, blogPosts, classJournal, courses } from "@/lib/site-data"
import { buildSearchIndex, type SearchIndex } from "@/lib/site-search"

/**
 * Chỉ mục rút gọn cho Ô tìm kiếm và Trợ lý (#124). Chỉ gọi ở server (app/layout.tsx): đây là
 * seam dữ liệu — khi nội dung chuyển sang Postgres, chỉ hàm này đổi nguồn, UI client giữ nguyên.
 */
export function getSearchIndex(): SearchIndex {
  return buildSearchIndex({ courses, posts: blogPosts, blogCategories, journal: classJournal })
}
