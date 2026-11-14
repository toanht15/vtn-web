/**
 * Điện thoại / máy tính bảng hay máy tính — theo LOẠI THIẾT BỊ, không theo độ rộng màn
 * (form "Gọi lại cho tôi": máy cầm tay tự mở Zalo, máy tính chỉ hiện nút).
 * iPadOS báo user agent giống Mac nên dựa thêm vào số điểm chạm.
 */
export function isPhoneOrTablet(userAgent: string, maxTouchPoints: number): boolean {
  if (/Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(userAgent)) return true
  return /Macintosh/i.test(userAgent) && maxTouchPoints > 1
}
