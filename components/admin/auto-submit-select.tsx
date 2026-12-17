"use client"

import type { ComponentProps } from "react"

// Ô chọn lọc của màn danh sách (vd Chuyên mục của Bài viết): đổi lựa chọn là gửi form GET chứa nó ngay, không
// cần nút Lọc. Không có JS thì Enter ở ô tìm vẫn gửi cả lựa chọn này.

export function AutoSubmitSelect(props: Omit<ComponentProps<"select">, "onChange">) {
  return <select {...props} onChange={(event) => event.currentTarget.form?.requestSubmit()} />
}
