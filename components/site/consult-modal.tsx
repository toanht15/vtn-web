"use client"

import { createContext, useContext, useEffect, useState, type FormEvent, type ReactNode } from "react"
import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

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

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    if (!form.get("name") || !form.get("phone") || !form.get("email")) {
      setStatus("Vui lòng nhập họ tên, số điện thoại và email.")
      return
    }
    e.currentTarget.reset()
    setStatus("Đã ghi nhận. Tư vấn viên sẽ liên hệ sớm nhất!")
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consult-modal-title"
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="surface-card relative max-h-[92vh] w-full max-w-md overflow-y-auto bg-white p-6 text-slate-950 shadow-2xl sm:p-8">
        <button
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:border-vtn-purple/40 hover:text-vtn-purple"
          onClick={onClose}
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        <span className="eyebrow">Tư vấn tuyển sinh</span>
        <h2 id="consult-modal-title" className="mt-4 text-2xl font-black leading-tight text-slate-950">Đăng ký khoá học</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Tư vấn viên sẽ liên hệ để xác nhận nhu cầu học, lịch khai giảng và hồ sơ cần chuẩn bị.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <Label htmlFor="cm-name" className="text-sm font-bold text-slate-700">Họ và tên</Label>
            <Input id="cm-name" name="name" className="mt-2 bg-white" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="cm-birthday" className="text-sm font-bold text-slate-700">Ngày sinh</Label>
              <Input id="cm-birthday" name="birthday" placeholder="dd/mm/yyyy" className="mt-2 bg-white" />
            </div>
            <div>
              <Label className="text-sm font-bold text-slate-700">Giới tính</Label>
              <div className="mt-2 grid min-h-11 grid-cols-2 rounded-lg border border-slate-200 bg-white p-1" role="radiogroup" aria-label="Giới tính">
                {["Nam", "Nữ"].map((item) => (
                  <button
                    type="button"
                    key={item}
                    role="radio"
                    aria-checked={gender === item}
                    className={cn(
                      "rounded-md text-sm font-black text-slate-600 transition",
                      gender === item && "bg-lime-100 text-vtn-purple",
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
            <Label htmlFor="cm-phone" className="text-sm font-bold text-slate-700">Số điện thoại</Label>
            <Input id="cm-phone" name="phone" type="tel" className="mt-2 bg-white" />
          </div>

          <div>
            <Label htmlFor="cm-course" className="text-sm font-bold text-slate-700">Khoá học đăng ký</Label>
            <Input id="cm-course" name="course" className="mt-2 bg-white" />
          </div>

          <div>
            <Label htmlFor="cm-email" className="text-sm font-bold text-slate-700">Email</Label>
            <Input id="cm-email" name="email" type="email" className="mt-2 bg-white" />
          </div>

          {status && <p className="text-center text-xs font-bold text-slate-700" role="alert">{status}</p>}

          <Button className="btn-primary mt-2 w-full h-auto">
            Nhận tư vấn ngay
          </Button>
        </form>
      </div>
    </div>
  )
}
