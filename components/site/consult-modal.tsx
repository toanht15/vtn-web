"use client"

import { createContext, useContext, useRef, useState, type FormEvent, type ReactNode } from "react"
import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { useDialogFocus } from "@/components/site/use-dialog-focus"

type ConsultModalContextType = { openModal: () => void }

const ConsultModalContext = createContext<ConsultModalContextType>({ openModal: () => {} })

export function useConsultModal() {
  return useContext(ConsultModalContext)
}

export function ConsultModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)

  return (
    <ConsultModalContext.Provider value={{ openModal: () => setOpen(true) }}>
      {children}
      {open && <ConsultModalUI onClose={() => setOpen(false)} />}
    </ConsultModalContext.Provider>
  )
}

function ConsultModalUI({ onClose }: { onClose: () => void }) {
  const [gender, setGender] = useState("Nam")
  const [status, setStatus] = useState("")
  const nameInputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useDialogFocus<HTMLDivElement>(true, onClose, { initialFocusRef: nameInputRef })

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    if (!form.get("name") || !form.get("phone") || !form.get("email")) {
      setStatus("Vui lòng nhập họ tên, số điện thoại và email.")
      return
    }
    e.currentTarget.reset()
    setStatus("Đã ghi nhận. Tư vấn viên sẽ liên hệ sớm nhất.")
  }

  const isErrorStatus = status.startsWith("Vui lòng")

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm" onClick={onClose} />
      <div
        ref={dialogRef}
        className="primary-panel relative w-full max-w-md rounded-2xl border border-white/15 p-7 text-white shadow-2xl sm:p-8"
        role="dialog"
        aria-modal="true"
        aria-labelledby="consult-modal-title"
        tabIndex={-1}
      >
        <button
          className="has-tooltip absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-white/25 text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-secondary"
          onClick={onClose}
          aria-label="Đóng"
          title="Đóng form tư vấn"
          data-tooltip="Đóng form"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 id="consult-modal-title" className="text-center text-2xl font-extrabold tracking-normal">Đăng ký khoá học</h2>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <Label htmlFor="cm-name" className="text-sm font-semibold text-white">Họ và tên</Label>
            <Input ref={nameInputRef} id="cm-name" name="name" required autoComplete="name" aria-invalid={isErrorStatus} className="mt-2 h-12 rounded-xl border-white/30 bg-white/10 text-white placeholder:text-white/50 focus-visible:bg-white/10 focus-visible:ring-vtn-secondary" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="cm-birthday" className="text-sm font-semibold text-white">Ngày tháng năm sinh</Label>
              <Input id="cm-birthday" name="birthday" type="date" autoComplete="bday" className="mt-2 h-12 rounded-xl border-white/30 bg-white/10 text-white [color-scheme:dark] placeholder:text-white/40 focus-visible:bg-white/10 focus-visible:ring-vtn-secondary" />
            </div>
            <div>
              <Label className="text-sm font-semibold text-white">Giới tính</Label>
              <div
                className="mt-2 grid h-12 grid-cols-2 rounded-xl border border-white/30 p-1"
                role="radiogroup"
                aria-label="Giới tính"
              >
                {["Nam", "Nữ"].map((item) => (
                  <button
                    type="button"
                    key={item}
                    role="radio"
                    aria-checked={gender === item}
                    className={cn(
                      "rounded-lg text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-secondary",
                      gender === item ? "bg-vtn-secondary text-vtn-ink" : "text-white/70 hover:text-white",
                    )}
                    onClick={() => setGender(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="cm-phone" className="text-sm font-semibold text-white">Số điện thoại</Label>
            <Input id="cm-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required aria-invalid={isErrorStatus} className="mt-2 h-12 rounded-xl border-white/30 bg-white/10 text-white placeholder:text-white/50 focus-visible:bg-white/10 focus-visible:ring-vtn-secondary" />
          </div>

          <div>
            <Label htmlFor="cm-course" className="text-sm font-semibold text-white">Khoá học đăng ký</Label>
            <Input id="cm-course" name="course" className="mt-2 h-12 rounded-xl border-white/30 bg-white/10 text-white placeholder:text-white/50 focus-visible:bg-white/10 focus-visible:ring-vtn-secondary" />
          </div>

          <div>
            <Label htmlFor="cm-email" className="text-sm font-semibold text-white">Email</Label>
            <Input id="cm-email" name="email" type="email" inputMode="email" autoComplete="email" required aria-invalid={isErrorStatus} className="mt-2 h-12 rounded-xl border-white/30 bg-white/10 text-white placeholder:text-white/50 focus-visible:bg-white/10 focus-visible:ring-vtn-secondary" />
          </div>

          {status && (
            <p
              className={cn("status-message", isErrorStatus ? "status-message-error" : "status-message-success")}
              role="status"
              aria-live="polite"
            >
              {status}
            </p>
          )}

          <Button className="mt-2 h-12 w-full rounded-full bg-vtn-secondary font-extrabold text-vtn-ink hover:bg-vtn-secondary-deep">
            NHẬN TƯ VẤN NGAY
          </Button>
        </form>
      </div>
    </div>
  )
}
