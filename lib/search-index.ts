import "server-only"

import { getBlog, getCatalog, getClassJournal } from "@/lib/content"
import { buildSearchIndex, type SearchIndex } from "@/lib/site-search"

/**
 * Chỉ mục rút gọn cho Ô tìm kiếm và Trợ lý (#124). Chỉ gọi ở server (app/layout.tsx): đây là
 * seam dữ liệu — nguồn đổi ở đây, UI client giữ nguyên. Khoá học (chỉ khoá đang tuyển, #128), bài viết
 * và nhật ký (#129) đọc từ DB qua các hàm có cache theo tag của lib/content.ts.
 */
export async function getSearchIndex(): Promise<SearchIndex> {
  const [{ courses }, { blogPosts, blogCategories }, { classJournal }] = await Promise.all([
    getCatalog(),
    getBlog(),
    getClassJournal(),
  ])
  return buildSearchIndex({ courses, posts: blogPosts, blogCategories, journal: classJournal })
}
