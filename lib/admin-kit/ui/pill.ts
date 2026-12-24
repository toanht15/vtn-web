// Viên thuốc chọn một trong nhiều: tab của trang sửa (client) và tab lọc của màn danh sách (server). Để ở file không có
// "use client": server component import hằng số từ file client chỉ nhận được một tham chiếu, không phải chuỗi class.

export const PILL_CLASS =
  "relative flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] whitespace-nowrap transition-colors duration-150"
export const PILL_ON = "bg-ad-soft font-bold text-ad-a"
export const PILL_OFF = "font-medium text-ad-m hover:bg-ad-softh/60 hover:text-ad-t"
