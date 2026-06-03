"use client"

import { createContext, useContext, useState, type FormEvent, type ReactNode } from "react"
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

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    if (!form.get("name") || !form.get("phone") || !form.get("email")) {
      setStatus("Vui lòng nhập họ tên, số điện thoại và email.")
      return
    }
    e.currentTarget.reset()
    setStatus("Đã ghi nhận. Tư vấn viên sẽ liên hệ để xác nhận thông tin phù hợp.")
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-vtn-blue-ink/55 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl border border-vtn-border bg-white p-8 text-vtn-dark shadow-2xl">
        <button
          className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-lg border border-vtn-border text-vtn-blue hover:bg-vtn-blue-soft"
          onClick={onClose}
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="pr-8 text-2xl font-black leading-tight text-vtn-blue-ink">Nhận tư vấn khóa phù hợp</h2>
        <p className="mt-2 text-sm leading-6 text-vtn-muted">
          Để lại thông tin cơ bản. Tư vấn viên sẽ giúp bạn kiểm tra lịch học, điều kiện hồ sơ và mức học phí trước khi đăng ký.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <Label htmlFor="cm-name" className="text-sm font-bold text-vtn-blue-ink">Họ và tên</Label>
            <Input id="cm-name" name="name" className="mt-2 h-12 rounded-lg border-vtn-border bg-white" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="cm-birthday" className="text-sm font-bold text-vtn-blue-ink">Ngày tháng năm sinh</Label>
              <Input id="cm-birthday" name="birthday" placeholder="dd/mm/yyyy" className="mt-2 h-12 rounded-lg border-vtn-border bg-white" />
            </div>
            <div>
              <Label className="text-sm font-bold text-vtn-blue-ink">Giới tính</Label>
              <div className="mt-2 grid h-12 grid-cols-2 rounded-lg border border-vtn-border bg-vtn-blue-soft/45 p-1" role="radiogroup" aria-label="Giới tính">
                {["Nam", "Nữ"].map((item) => (
                  <button
                    type="button"
                    key={item}
                    role="radio"
                    aria-checked={gender === item}
                    className={cn(
                      "rounded-md text-sm font-black transition",
                      gender === item ? "bg-vtn-blue text-white" : "text-vtn-muted hover:text-vtn-blue-ink",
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
            <Label htmlFor="cm-phone" className="text-sm font-bold text-vtn-blue-ink">Số điện thoại</Label>
            <Input id="cm-phone" name="phone" type="tel" className="mt-2 h-12 rounded-lg border-vtn-border bg-white" />
          </div>

          <div>
            <Label htmlFor="cm-course" className="text-sm font-bold text-vtn-blue-ink">Khoá học cần tư vấn</Label>
            <Input id="cm-course" name="course" className="mt-2 h-12 rounded-lg border-vtn-border bg-white" />
          </div>

          <div>
            <Label htmlFor="cm-email" className="text-sm font-bold text-vtn-blue-ink">Email</Label>
            <Input id="cm-email" name="email" type="email" className="mt-2 h-12 rounded-lg border-vtn-border bg-white" />
          </div>

          {status && (
            <p className="rounded-lg bg-vtn-blue-soft px-3 py-2 text-sm font-semibold text-vtn-blue-ink" role={status.startsWith("Vui") ? "alert" : "status"}>
              {status}
            </p>
          )}

          <Button className="mt-2 h-12 w-full rounded-lg bg-vtn-lime font-black text-vtn-blue-ink hover:bg-[#a9cc00]">
            Gửi thông tin để được hỗ trợ
          </Button>
        </form>
      </div>
    </div>
  )
}
