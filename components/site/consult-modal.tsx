"use client"

import { createContext, useContext, useState, type FormEvent, type ReactNode } from "react"
import { CheckCircle2, X } from "lucide-react"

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
    setStatus("Đã ghi nhận. Tư vấn viên sẽ liên hệ để xác nhận nhu cầu trước khi đăng ký.")
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-vtn-dark/45 backdrop-blur-sm" onClick={onClose} />
      <div className="modal-panel relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[10px] bg-white p-6 text-vtn-dark shadow-[0_24px_70px_rgba(15,23,42,.18)] sm:p-8">
        <button
          className="icon-button absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-vtn-blue/25 text-vtn-blue hover:bg-vtn-blue/10"
          onClick={onClose}
          aria-label="Đóng"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <h2 className="pr-8 text-xl font-black tracking-normal sm:text-2xl">Nhận tư vấn miễn phí</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Thông tin này chỉ dùng để tư vấn viên liên hệ, gửi lộ trình và xác nhận chi
          phí/lịch học trước khi bạn quyết định đăng ký.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <Label htmlFor="cm-name" className="text-sm font-bold text-vtn-dark">Họ và tên</Label>
            <Input id="cm-name" name="name" className="mt-2 h-11 rounded-[8px] border-slate-300 bg-white text-vtn-dark" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="cm-birthday" className="text-sm font-bold text-vtn-dark">Ngày tháng năm sinh</Label>
              <Input id="cm-birthday" name="birthday" type="date" className="mt-2 h-11 rounded-[8px] border-slate-300 bg-white text-vtn-dark" />
            </div>
            <div>
              <Label className="text-sm font-bold text-vtn-dark">Giới tính</Label>
              <div className="mt-2 grid h-11 grid-cols-2 rounded-[8px] border border-slate-300 bg-white p-1" role="radiogroup" aria-label="Giới tính">
                {["Nam", "Nữ"].map((item) => (
                  <button
                    type="button"
                    key={item}
                    role="radio"
                    aria-checked={gender === item}
                    className={cn(
                      "rounded-[6px] text-sm font-bold transition-colors duration-200",
                      gender === item ? "bg-vtn-blue text-white" : "text-slate-600 hover:bg-vtn-blue/5",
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
            <Label htmlFor="cm-phone" className="text-sm font-bold text-vtn-dark">Số điện thoại</Label>
            <Input id="cm-phone" name="phone" type="tel" className="mt-2 h-11 rounded-[8px] border-slate-300 bg-white text-vtn-dark" />
          </div>

          <div>
            <Label htmlFor="cm-course" className="text-sm font-bold text-vtn-dark">Khoá học quan tâm</Label>
            <Input id="cm-course" name="course" className="mt-2 h-11 rounded-[8px] border-slate-300 bg-white text-vtn-dark" />
          </div>

          <div>
            <Label htmlFor="cm-email" className="text-sm font-bold text-vtn-dark">Email</Label>
            <Input id="cm-email" name="email" type="email" className="mt-2 h-11 rounded-[8px] border-slate-300 bg-white text-vtn-dark" />
          </div>

          <div className="rounded-[8px] bg-vtn-soft p-4 text-xs leading-5 text-slate-700">
            <p className="flex gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-vtn-blue" aria-hidden="true" />
              <span>Bạn có thể yêu cầu ngừng tư vấn hoặc hỏi thêm trước khi đăng ký.</span>
            </p>
          </div>

          {status && <p className="text-center text-xs font-bold text-vtn-blue" role="status">{status}</p>}

          <Button className="btn-red mt-2 h-11 w-full">
            Gửi nhu cầu tư vấn
          </Button>
        </form>
      </div>
    </div>
  )
}
