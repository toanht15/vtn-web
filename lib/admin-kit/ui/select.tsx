import { ChevronDown } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

import { CONTROL_CLASS } from "./input"

/** Ô chọn của trình duyệt, cùng dáng với Input. `className` áp vào khung ngoài (để đặt chiều rộng). */
function Select({ className, selectClassName, ...props }: React.ComponentProps<"select"> & { selectClassName?: string }) {
  return (
    <span className={cn("relative block w-full", className)}>
      <select className={cn(CONTROL_CLASS, "h-11.5 cursor-pointer appearance-none truncate pr-10 pl-3.5", selectClassName)} {...props} />
      <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3.5 size-4.5 -translate-y-1/2 text-ad-m" />
    </span>
  )
}

export { Select }
