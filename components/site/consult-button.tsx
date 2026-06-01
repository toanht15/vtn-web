"use client"

import { type ReactNode } from "react"

import { Button, type ButtonProps } from "@/components/ui/button"
import { useConsultModal } from "@/components/site/consult-modal"

export function ConsultButton({
  className,
  children,
  variant = "lime",
}: {
  className?: string
  children?: ReactNode
  variant?: ButtonProps["variant"]
}) {
  const { openModal } = useConsultModal()
  return (
    <Button variant={variant} className={className} onClick={openModal}>
      {children ?? "NHẬN TƯ VẤN NGAY"}
    </Button>
  )
}
