"use client"

import { type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import type { ButtonProps } from "@/components/ui/button"
import { useConsultModal } from "@/components/site/consult-modal"

type ConsultButtonProps = Omit<ButtonProps, "onClick"> & {
  children?: ReactNode
}

export function ConsultButton({ className, children, ...props }: ConsultButtonProps) {
  const { openModal } = useConsultModal()
  return (
    <Button className={className} onClick={openModal} {...props}>
      {children ?? "NHẬN TƯ VẤN NGAY"}
    </Button>
  )
}
