import { cn } from "@/lib/utils"

export function Container({
  className,
  children,
}: Readonly<{
  className?: string
  children: React.ReactNode
}>) {
  return <div className={cn("vtn-container", className)}>{children}</div>
}
