"use client"

import type { ComponentProps } from "react"

import { Select } from "@/lib/admin-kit/ui/select"
import { cn } from "@/lib/utils"

// Ô chọn lọc của màn danh sách (vd Chuyên mục của Bài viết): đổi lựa chọn là gửi form GET chứa nó ngay, không
// cần nút Lọc. Không có JS thì Enter ở ô tìm vẫn gửi cả lựa chọn này.

export function AutoSubmitSelect({ selectClassName, ...props }: Omit<ComponentProps<typeof Select>, "onChange">) {
  return <Select {...props} selectClassName={cn("h-11 rounded-full pl-4.5", selectClassName)} onChange={(event) => event.currentTarget.form?.requestSubmit()} />
}
