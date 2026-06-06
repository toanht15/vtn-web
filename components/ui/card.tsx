import * as React from "react"

import { cn } from "@/lib/utils"

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-2xl border border-blue-100/80 bg-white/95 text-card-foreground shadow-[0_10px_28px_rgba(30,64,175,.09)]",
        className,
      )}
      {...props}
    />
  ),
)
Card.displayName = "Card"

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("p-6", className)} {...props} />
  ),
)
CardContent.displayName = "CardContent"

export { Card, CardContent }
