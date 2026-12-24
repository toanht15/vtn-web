// Bỏ dấu tiếng Việt + chữ thường, cùng một bảng chữ cho JS (ô tìm) và SQL (cột `leads.name_folded`), không cần
// extension `unaccent`. Đổi bảng chữ là đổi biểu thức của cột: phải có migration mới.

const ACCENTED = "àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ"
export const FOLD_FROM = ACCENTED + ACCENTED.toUpperCase()
export const FOLD_TO = [...FOLD_FROM].map((c) => c.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D")).join("")

export function foldVietnamese(text: string): string {
  return [...text.toLowerCase()].map((c) => FOLD_TO[FOLD_FROM.indexOf(c)]?.toLowerCase() ?? c).join("")
}
