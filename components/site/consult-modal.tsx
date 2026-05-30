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
    setStatus("Đã ghi nhận. Tư vấn viên sẽ liên hệ sớm nhất!")
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-3xl bg-vtn-purple p-8 text-white shadow-2xl">
        <button
          className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border-2 border-vtn-lime text-vtn-lime hover:bg-vtn-lime/10"
          onClick={onClose}
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="text-center text-2xl font-black tracking-wide">ĐĂNG KÝ KHOÁ HỌC</h2>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <Label htmlFor="cm-name" className="text-sm font-bold text-white">Họ và tên</Label>
            <Input id="cm-name" name="name" className="mt-2 h-12 rounded-xl border-white/30 bg-transparent text-white placeholder:text-white/50" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="cm-birthday" className="text-sm font-bold text-white">Ngày tháng năm sinh</Label>
              <Input id="cm-birthday" name="birthday" placeholder="dd/mm/yyyy" className="mt-2 h-12 rounded-xl border-white/30 bg-transparent text-white placeholder:text-white/40" />
            </div>
            <div>
              <Label className="text-sm font-bold text-white">Giới tính</Label>
              <div className="mt-2 grid h-12 grid-cols-2 rounded-xl border border-white/30 p-1">
                {["Nam", "Nữ"].map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={cn(
                      "rounded-lg text-sm font-black transition",
                      gender === item ? "bg-vtn-lime text-vtn-dark" : "text-white/70 hover:text-white",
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
            <Label htmlFor="cm-phone" className="text-sm font-bold text-white">Số điện thoại</Label>
            <Input id="cm-phone" name="phone" type="tel" className="mt-2 h-12 rounded-xl border-white/30 bg-transparent text-white placeholder:text-white/50" />
          </div>

          <div>
            <Label htmlFor="cm-course" className="text-sm font-bold text-white">Khoá học đăng ký</Label>
            <Input id="cm-course" name="course" className="mt-2 h-12 rounded-xl border-white/30 bg-transparent text-white placeholder:text-white/50" />
          </div>

          <div>
            <Label htmlFor="cm-email" className="text-sm font-bold text-white">Email</Label>
            <Input id="cm-email" name="email" type="email" className="mt-2 h-12 rounded-xl border-white/30 bg-transparent text-white placeholder:text-white/50" />
          </div>

          {status && <p className="text-center text-xs font-bold text-white/90">{status}</p>}

          <Button className="mt-2 h-12 w-full rounded-full bg-vtn-lime font-black text-vtn-dark hover:bg-[#c8ee00]">
            NHẬN TƯ VẤN NGAY
          </Button>
        </form>
      </div>
    </div>
  )
}
