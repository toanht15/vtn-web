"use client"

import { type ReactNode } from "react"

import { useConsultModal } from "@/components/site/consult-modal"
import { Button, type ButtonProps } from "@/components/ui/button"

type ConsultButtonProps = ButtonProps & {
  children?: ReactNode
}

export function ConsultButton({ className, children, variant = "primary", ...props }: ConsultButtonProps) {
  const { openModal } = useConsultModal()
  return (
    <Button className={className} onClick={openModal} variant={variant} {...props}>
      {children ?? "NHẬN TƯ VẤN NGAY"}
    </Button>
  )
}
