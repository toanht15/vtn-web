"use client"

import { FormEvent, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

type Status = "idle" | "sending" | "success" | "error"

type Props = {
  courseTitle: string
}

async function sendToZalo(data: Record<string, string>): Promise<void> {
  const token = process.env.NEXT_PUBLIC_ZALO_OA_TOKEN
  if (!token) {
    // In dev without a token: log and pretend success
    console.info("[RegistrationForm] Zalo OA token not configured. Form data:", data)
    await new Promise((r) => setTimeout(r, 600))
    return
  }

  const text = [
    `📋 ĐĂNG KÝ KHOÁ HỌC MỚI`,
    `Khoá học: ${data.course}`,
    `Họ tên: ${data.name}`,
    `SĐT: ${data.phone}`,
    `Email: ${data.email}`,
    `Ngày sinh: ${data.birthday || "—"}`,
    `Giới tính: ${data.gender}`,
    `CCCD: ${data.cccd || "—"} (cấp ${data.issuedDate || "—"})`,
    `Dân tộc: ${data.ethnicity || "—"}`,
  ].join("\n")

  const res = await fetch("https://openapi.zalo.me/v2.0/oa/message", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      access_token: token,
    },
    body: JSON.stringify({
      recipient: { message_tag: "CONFIRMED_OPT_IN" },
      message: { text },
    }),
  })

  if (!res.ok) throw new Error(`Zalo API error: ${res.status}`)
}

export function RegistrationForm({ courseTitle }: Props) {
  const [gender, setGender] = useState("Nữ")
  const [status, setStatus] = useState<Status>("idle")

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const name = form.get("name") as string
    const phone = form.get("phone") as string
    const email = form.get("email") as string

    if (!name.trim() || !phone.trim() || !email.trim()) {
      setStatus("error")
      return
    }

    setStatus("sending")
    try {
      await sendToZalo({
        course: courseTitle,
        name,
        phone,
        email,
        birthday: form.get("birthday") as string,
        gender,
        cccd: form.get("cccd") as string,
        issuedDate: form.get("issuedDate") as string,
        ethnicity: form.get("ethnicity") as string,
      })
      setStatus("success")
      e.currentTarget.reset()
    } catch {
      setStatus("error")
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-[22px] bg-vtn-blue p-8 text-center text-white shadow-xl">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-vtn-lime">
          <span className="text-2xl font-black text-vtn-dark">✓</span>
        </div>
        <h3 className="mt-4 text-lg font-black">Đăng ký thành công!</h3>
        <p className="mt-2 text-sm text-white/80">
          Tư vấn viên sẽ liên hệ với bạn qua số điện thoại trong vòng 24 giờ.
        </p>
        <p className="mt-4 text-xs text-white/55">
          Hoặc liên hệ ngay: <strong className="text-white">038.260.2840</strong>
        </p>
        <button
          className="mt-5 text-xs font-bold text-vtn-lime hover:underline"
          onClick={() => setStatus("idle")}
        >
          Đăng ký khoá khác
        </button>
      </div>
    )
  }

  return (
    <div className="rounded-[22px] bg-vtn-blue p-6 text-white shadow-xl">
      <h2 className="text-center text-lg font-black">ĐĂNG KÝ KHOÁ HỌC</h2>
      <p className="mt-1 text-center text-[11px] text-white/60">{courseTitle}</p>

      <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
        <div>
          <Label htmlFor="rf-name" className="text-xs font-bold text-white">
            Họ và tên <span className="text-vtn-lime">*</span>
          </Label>
          <Input
            id="rf-name"
            name="name"
            className="mt-1 border-white/30 bg-transparent text-white placeholder:text-white/40"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="rf-ethnicity" className="text-xs font-bold text-white">
              Dân tộc
            </Label>
            <Input
              id="rf-ethnicity"
              name="ethnicity"
              defaultValue="Kinh"
              className="mt-1 border-white/30 bg-transparent text-white"
            />
          </div>
          <div>
            <Label className="text-xs font-bold text-white">Giới tính</Label>
            <div className="mt-1 grid h-10 grid-cols-2 rounded-xl border border-white/30 p-1">
              {["Nam", "Nữ"].map((g) => (
                <button
                  type="button"
                  key={g}
                  className={cn(
                    "rounded-lg text-xs font-black transition",
                    gender === g ? "bg-vtn-lime text-vtn-dark" : "text-white/70 hover:text-white",
                  )}
                  onClick={() => setGender(g)}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="rf-birthday" className="text-xs font-bold text-white">
              Ngày sinh
            </Label>
            <Input
              id="rf-birthday"
              name="birthday"
              placeholder="dd/mm/yyyy"
              className="mt-1 border-white/30 bg-transparent text-white placeholder:text-white/40"
            />
          </div>
          <div>
            <Label htmlFor="rf-phone" className="text-xs font-bold text-white">
              Số điện thoại <span className="text-vtn-lime">*</span>
            </Label>
            <Input
              id="rf-phone"
              name="phone"
              type="tel"
              className="mt-1 border-white/30 bg-transparent text-white"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="rf-cccd" className="text-xs font-bold text-white">
              Căn cước công dân
            </Label>
            <Input
              id="rf-cccd"
              name="cccd"
              className="mt-1 border-white/30 bg-transparent text-white"
            />
          </div>
          <div>
            <Label htmlFor="rf-issued" className="text-xs font-bold text-white">
              Ngày cấp
            </Label>
            <Input
              id="rf-issued"
              name="issuedDate"
              placeholder="dd/mm/yyyy"
              className="mt-1 border-white/30 bg-transparent text-white placeholder:text-white/40"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="rf-email" className="text-xs font-bold text-white">
            Email <span className="text-vtn-lime">*</span>
          </Label>
          <Input
            id="rf-email"
            name="email"
            type="email"
            className="mt-1 border-white/30 bg-transparent text-white"
          />
        </div>

        {status === "error" && (
          <p className="text-center text-xs font-bold text-vtn-lime">
            Vui lòng nhập đầy đủ họ tên, số điện thoại và email.
          </p>
        )}

        <Button
          type="submit"
          disabled={status === "sending"}
          className="w-full rounded-full bg-vtn-lime font-black text-vtn-dark hover:bg-[#c8ee00] disabled:opacity-70"
        >
          {status === "sending" ? "Đang gửi..." : "GỬI ĐĂNG KÝ"}
        </Button>

        <p className="text-center text-[10px] text-white/45">
          Hoặc gọi ngay: <span className="font-bold text-white/70">038.260.2840</span>
        </p>
      </form>
    </div>
  )
}
