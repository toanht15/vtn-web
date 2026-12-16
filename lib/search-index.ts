import "server-only"

import { getCatalog } from "@/lib/content"
import { blogCategories, blogPosts, classJournal } from "@/lib/site-data"
import { buildSearchIndex, type SearchIndex } from "@/lib/site-search"

/**
 * Chỉ mục rút gọn cho Ô tìm kiếm và Trợ lý (#124). Chỉ gọi ở server (app/layout.tsx): đây là
 * seam dữ liệu — nguồn đổi ở đây, UI client giữ nguyên. Khoá học đọc từ DB qua `getCatalog()` (chỉ khoá
 * đang tuyển, #128); bài viết và nhật ký còn đọc lib/data tới #129.
 */
export async function getSearchIndex(): Promise<SearchIndex> {
  const { courses } = await getCatalog()
  return buildSearchIndex({ courses, posts: blogPosts, blogCategories, journal: classJournal })
}
