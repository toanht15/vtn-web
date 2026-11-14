// Ngắt dòng tiếng Việt (Feedback v1 → Quy tắc chung): trả về chuỗi có khoảng trắng không ngắt
// (NBSP) ở những chỗ không được xuống dòng. Hàm thuần, dùng cho tiêu đề/nhãn.

const NBSP = " "

/** Cụm không được tách (so khớp không phân biệt hoa thường). */
const PHRASES = ["Việt Tinh Nguyên", "khóa bồi dưỡng", "khoá bồi dưỡng", "học tập", "lưu trữ"]

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

export function vnNoBreak(text: string): string {
  let result = text
  for (const phrase of PHRASES) {
    const pattern = new RegExp(escape(phrase).replace(/ /g, "\\s+"), "giu")
    result = result.replace(pattern, (match) => match.replace(/\s+/g, NBSP))
  }
  // "Khóa 29", "Khoá 39"
  result = result.replace(/(Kh[oó][áa])\s+(\d+)/giu, `$1${NBSP}$2`)
  // Dấu gạch "–" dính vào chữ đứng trước để nằm cuối dòng trên.
  result = result.replace(/\s+–/g, `${NBSP}–`)
  // Không để một từ đơn ở dòng cuối.
  result = result.replace(/\s+(\S+)\s*$/u, `${NBSP}$1`)
  return result
}
