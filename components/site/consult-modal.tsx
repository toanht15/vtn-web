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
      <div className="absolute inset-0 bg-vtn-blue-deep/55 backdrop-blur-sm" onClick={onClose} />
      <div className="bezel blue-bezel relative w-full max-w-md">
        <div className="bezel-core relative p-8">
          <button
            className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/10 text-vtn-lime motion-smooth hover:bg-white/15"
            onClick={onClose}
            aria-label="Đóng"
          >
            <X className="h-4 w-4" strokeWidth={1.45} />
          </button>

          <h2 className="text-center text-2xl font-black text-white">Đăng ký khóa học</h2>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <Label htmlFor="cm-name" className="text-sm font-bold text-white">Họ và tên</Label>
            <Input id="cm-name" name="name" className="mt-2 h-12 bg-white/10 text-white ring-white/20 placeholder:text-white/50 focus-visible:ring-vtn-lime" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="cm-birthday" className="text-sm font-bold text-white">Ngày tháng năm sinh</Label>
              <Input id="cm-birthday" name="birthday" placeholder="dd/mm/yyyy" className="mt-2 h-12 bg-white/10 text-white ring-white/20 placeholder:text-white/40 focus-visible:ring-vtn-lime" />
            </div>
            <div>
              <Label className="text-sm font-bold text-white">Giới tính</Label>
              <div className="mt-2 grid h-12 grid-cols-2 rounded-full bg-white/10 p-1 ring-1 ring-white/20">
                {["Nam", "Nữ"].map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={cn(
                      "rounded-full text-sm font-black motion-smooth",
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
            <Input id="cm-phone" name="phone" type="tel" className="mt-2 h-12 bg-white/10 text-white ring-white/20 placeholder:text-white/50 focus-visible:ring-vtn-lime" />
          </div>

          <div>
            <Label htmlFor="cm-course" className="text-sm font-bold text-white">Khoá học đăng ký</Label>
            <Input id="cm-course" name="course" className="mt-2 h-12 bg-white/10 text-white ring-white/20 placeholder:text-white/50 focus-visible:ring-vtn-lime" />
          </div>

          <div>
            <Label htmlFor="cm-email" className="text-sm font-bold text-white">Email</Label>
            <Input id="cm-email" name="email" type="email" className="mt-2 h-12 bg-white/10 text-white ring-white/20 placeholder:text-white/50 focus-visible:ring-vtn-lime" />
          </div>

          {status && <p className="text-center text-xs font-bold text-white/90">{status}</p>}

          <Button className="mt-2 h-12 w-full rounded-full bg-vtn-lime font-black text-vtn-dark hover:bg-[#bdeb21]">
            NHẬN TƯ VẤN NGAY
          </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
