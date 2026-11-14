const WORDS_PER_MINUTE = 200

/** Số phút đọc ước tính của một đoạn Markdown (tối thiểu 1). */
export function readingMinutes(markdown: string): number {
  const words = markdown.replace(/[#*_>`[\]()!-]/g, " ").split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))
}
