import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"

// Nút của Trang quản trị (docs/admin-ui.md §3). Tách khỏi components/ui/button của site: nút site có màu và bóng tím
// cố định, nút ở đây đi theo theme. Mỗi nhóm nút chỉ MỘT nút `default` (tô đậm).

const buttonVariants = cva(
  cn(
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border font-bold",
    "transition-[background-color,color,border-color,transform,opacity] duration-150 active:translate-y-px",
    "disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
  ),
  {
    variants: {
      variant: {
        default: "border-transparent bg-ad-p text-ad-pt hover:bg-ad-ph",
        outline: "border-ad-in bg-ad-s text-ad-t hover:border-ad-p hover:bg-ad-s2",
        soft: "border-transparent bg-ad-soft text-ad-a hover:bg-ad-softh",
        ghost: "border-transparent bg-transparent text-ad-t hover:bg-ad-softh",
        danger: "border-transparent bg-ad-red text-ad-pt hover:opacity-90",
        "danger-outline": "border-ad-red bg-ad-s text-ad-red hover:bg-ad-red/8",
      },
      size: {
        default: "h-11 px-5 text-[15px]",
        sm: "h-9 px-4 text-sm max-lg:h-11",
        lg: "h-13 px-7 text-[17px]",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
)

export type ButtonProps = React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button"
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

export { Button, buttonVariants }
