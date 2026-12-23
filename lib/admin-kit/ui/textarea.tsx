import * as React from "react"

import { cn } from "@/lib/utils"

import { CONTROL_CLASS } from "./input"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(CONTROL_CLASS, "read-only:bg-ad-s2 field-sizing-content min-h-24 px-3.5 py-2.5 leading-normal", className)} {...props} />
}

export { Textarea }
