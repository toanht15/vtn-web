"use client"

import { type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import type { ButtonProps } from "@/components/ui/button"
import { useConsultModal, type ConsultOptions } from "@/components/site/consult-modal"

type ConsultButtonProps = Omit<ButtonProps, "onClick"> & {
  children?: ReactNode
  /** Khoá điền sẵn / vị trí nút cho Nguồn của Lead. */
  consult?: ConsultOptions
}

export function ConsultButton({ className, children, consult, ...props }: ConsultButtonProps) {
  const { openModal } = useConsultModal()
  return (
    <Button className={className} onClick={() => openModal(consult ?? {})} {...props}>
      {children ?? "NHẬN TƯ VẤN NGAY"}
    </Button>
  )
}
