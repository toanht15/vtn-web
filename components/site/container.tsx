import type { HTMLAttributes } from "react"

import { cn } from "@/lib/utils"

export function Container({
  className,
  children,
  ...props
}: Readonly<HTMLAttributes<HTMLDivElement>>) {
  return <div className={cn("vtn-container", className)} {...props}>{children}</div>
}
