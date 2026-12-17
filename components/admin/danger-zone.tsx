"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { DeleteResult, Usage } from "@/lib/admin-kit/publishing/types"

// Vùng nguy hiểm cuối tab Thông tin chung (docs/admin-ui.md §6): mỗi hành động một câu hậu quả, hộp xác
// nhận nêu đúng tên mục; DB chặn (đang được dùng) → nói rõ dùng ở đâu, kèm link.

export type DangerAction = {
  /** Nút, vd "Xoá danh mục". */
  label: string
  /** Câu hậu quả. */
  consequence: string
  /** Câu khi DB chặn, vd "Đang có 3 khoá thuộc danh mục này…". */
  inUse?: (count: number) => string
  /** Chữ trên nút xác nhận khi đang chạy. Mặc định "Đang xoá…". */
  pendingLabel?: string
  run: () => Promise<DeleteResult | null>
}

export function DangerZone({ itemName, action, actions }: { itemName: string; action?: DangerAction; actions?: readonly DangerAction[] }) {
  const list = [...(actions ?? []), ...(action ? [action] : [])]
  return (
    <section aria-labelledby="danger-zone-title" className="mt-8 rounded-xl border border-vtn-accent/40 bg-white p-6">
      <h2 id="danger-zone-title" className="text-base font-black text-vtn-accent-ink">
        Vùng nguy hiểm
      </h2>
      <div className="divide-y divide-neutral-100">
        {list.map((item) => (
          <DangerRow key={item.label} itemName={itemName} action={item} />
        ))}
      </div>
    </section>
  )
}

function DangerRow({ itemName, action }: { itemName: string; action: DangerAction }) {
  const [confirming, setConfirming] = useState(false)
  const [pending, setPending] = useState(false)
  const [usages, setUsages] = useState<Usage[] | null>(null)

  async function run() {
    setPending(true)
    const result = await action.run()
    setPending(false)
    setConfirming(false)
    if (result && !result.ok && result.reason === "in-use") setUsages(result.usages)
  }

  return (
    <div className="py-4 first:pt-4 last:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl text-sm text-neutral-600">{action.consequence}</p>
        <Button
          type="button"
          variant="outline"
          className="border-vtn-accent-ink text-vtn-accent-ink hover:bg-vtn-accent/5 hover:text-vtn-accent-ink"
          onClick={() => setConfirming(true)}
        >
          {action.label}
        </Button>
      </div>
      {usages ? (
        <div role="alert" className="mt-4 rounded-lg border border-vtn-accent/40 bg-vtn-accent/5 p-4 text-sm text-vtn-accent-ink">
          <p className="font-medium">{action.inUse?.(usages.length) ?? `Đang được dùng ở ${usages.length} nơi.`}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {usages.map((usage) => (
              <li key={usage.label}>
                {usage.href ? (
                  <a href={usage.href} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                    {usage.label}
                  </a>
                ) : (
                  usage.label
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <Dialog open={confirming} onOpenChange={(open) => (!open && !pending ? setConfirming(false) : undefined)}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>
              {action.label} “{itemName}”?
            </DialogTitle>
            <DialogDescription>{action.consequence}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirming(false)}>
              Huỷ
            </Button>
            <Button type="button" disabled={pending} className="bg-vtn-accent-ink text-white hover:bg-vtn-accent-ink/90" onClick={run}>
              {pending ? (action.pendingLabel ?? "Đang xoá…") : action.label}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
