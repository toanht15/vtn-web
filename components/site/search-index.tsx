"use client"

import { createContext, useContext, type ReactNode } from "react"

import type { SearchIndex } from "@/lib/site-search"

// Chỉ mục rút gọn do server dựng (lib/search-index.ts) — Ô tìm kiếm và Trợ lý đọc từ đây
// thay vì import thẳng lib/site-data, để nội dung đầy đủ không bị đóng vào JS trình duyệt (#124).

const SearchIndexContext = createContext<SearchIndex | null>(null)

export function SearchIndexProvider({ index, children }: { index: SearchIndex; children: ReactNode }) {
  return <SearchIndexContext.Provider value={index}>{children}</SearchIndexContext.Provider>
}

export function useSearchIndex(): SearchIndex {
  const index = useContext(SearchIndexContext)
  // Thiếu provider thì báo ngay, thay vì Ô tìm kiếm âm thầm không ra gì.
  if (!index) throw new Error("useSearchIndex cần <SearchIndexProvider> (app/layout.tsx)")
  return index
}
