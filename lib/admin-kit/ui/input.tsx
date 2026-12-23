import * as React from "react"

import { cn } from "@/lib/utils"

/** Khung chung của ô nhập, ô chọn (Select), ô nhiều dòng (Textarea). Viền focus: app/admin-theme.css. */
export const CONTROL_CLASS =
  "w-full rounded-[14px] border border-ad-in bg-ad-s text-[15px] text-ad-t transition-[border-color,box-shadow] duration-150 placeholder:text-ad-m disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-ad-red max-md:text-base"

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(CONTROL_CLASS, "h-11.5 px-3.5 read-only:bg-ad-s2 file:border-0 file:bg-transparent file:text-sm file:font-medium", className)}
      {...props}
    />
  )
}

export { Input }
