"use client"

import { type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { useConsultModal } from "@/components/site/consult-modal"

export function ConsultButton({ className, children }: { className?: string; children?: ReactNode }) {
  const { openModal } = useConsultModal()
  return (
    <Button className={className} onClick={openModal}>
      {children ?? "Nhận tư vấn khóa phù hợp"}
    </Button>
  )
}
