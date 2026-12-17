// Số điện thoại trong Cài đặt site (#169) ghi theo cách hiện cho khách ("038.260.2840"); link gọi bỏ mọi ký tự
// không phải số (giữ dấu + đầu, nếu có). Hàm thuần: site và Trang quản trị (kiểm khi Xuất bản) dùng chung.

/** Chỉ các chữ số (và dấu + đầu) của một số điện thoại. */
export function phoneDigits(phone: string): string {
  const trimmed = phone.trim()
  return (trimmed.startsWith("+") ? "+" : "") + trimmed.replace(/\D/g, "")
}

/** `tel:` link của một số điện thoại. */
export const telHref = (phone: string) => `tel:${phoneDigits(phone)}`

/** Địa chỉ nhiều dòng (Cài đặt site) thành các dòng không rỗng. */
export const addressLines = (address: string) =>
  address
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
