"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { Check } from "lucide-react"

import { LeadSendError, sendLead } from "@/components/site/consult-modal"
import { LeadConsent, useConsentShownAt } from "@/components/site/lead-consent"
import { LeadHoneypot } from "@/components/site/lead-honeypot"
import { useSiteSettings } from "@/components/site/site-settings"
import { useTurnstile } from "@/components/site/turnstile"
import { isPhoneOrTablet } from "@/lib/device"
import { LEAD_HONEYPOT, LEAD_MAX_LENGTH, validateLead, type LeadField } from "@/lib/lead"
import { cn } from "@/lib/utils"

// Form "Gọi lại cho tôi" (COURSE-05) — một cách thu Lead (CONTEXT.md → Lead).
// Bảng trạng thái ①–⑥ trong docs/feedback-v1.md → COURSE-05 · Sau khi bấm.

const ZALO_REDIRECT_MS = 1200

type Status = "idle" | "submitting" | "success" | "failed" | "rate-limited"

type CallbackFormProps = {
  /** Tên khoá đang xem — hiện trên nhãn "Khoá: …" và ghi vào Lead. */
  courseLabel?: string
  /** Nguồn của Lead, vd "Khoá học · Form gọi lại · <slug>". */
  source: string
  /** Tiêu đề khung (mặc định "Đăng ký khoá học"). */
  title?: string
  /**
   * Form Lớp học thực tế: "Khoá học đăng ký" là ô nhập thường (tự điền, khách xoá/gõ tay được)
   * thay cho nhãn "Khoá: …" cố định.
   */
  editableCourse?: boolean
  className?: string
}

const inputClass =
  "mt-2 h-[50px] w-full rounded-[15px] border border-white bg-transparent px-[18px] text-[18px] text-white outline-none transition hover:bg-white/[0.06] focus-visible:ring-[3px] focus-visible:ring-vtn-secondary aria-[invalid=true]:border-vtn-accent aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-vtn-accent"

export function CallbackForm({ courseLabel, source, title = "Đăng ký khoá học", editableCourse = false, className }: CallbackFormProps) {
  const [status, setStatus] = useState<Status>("idle")
  const consentShownAt = useConsentShownAt()
  const [errors, setErrors] = useState<Partial<Record<LeadField, string>>>({})
  const [handheld, setHandheld] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const turnstile = useTurnstile("lead")
  // Link Zalo: Trang quản trị → Cài đặt site → Thông tin công ty (#169).
  const zaloUrl = useSiteSettings().companyInfo.zaloUrl

  // ⑤ Điện thoại & máy tính bảng: tự mở Zalo sau ~1,2 giây.
  useEffect(() => {
    if (status !== "success" || !handheld) return
    const timer = window.setTimeout(() => window.location.assign(zaloUrl), ZALO_REDIRECT_MS)
    return () => window.clearTimeout(timer)
  }, [status, handheld, zaloUrl])

  function check(name: string, phone: string, course = courseLabel) {
    return validateLead({ name, phone, course, source })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === "submitting") return
    const form = new FormData(event.currentTarget)
    const course = editableCourse ? String(form.get("course") ?? "") : courseLabel
    const validation = check(String(form.get("name") ?? ""), String(form.get("phone") ?? ""), course)
    if (!validation.ok) {
      setErrors(validation.errors)
      const first = (["name", "phone", "course"] as const).find((key) => validation.errors[key])
      formRef.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus()
      return
    }
    setErrors({})
    setStatus("submitting")
    const result = await sendLead(validation.lead, String(form.get(LEAD_HONEYPOT) ?? ""), consentShownAt(), await turnstile.getToken())
    turnstile.reset()
    if (result === "success") {
      setHandheld(isPhoneOrTablet(navigator.userAgent, navigator.maxTouchPoints ?? 0))
      formRef.current?.reset()
    }
    setStatus(result)
  }

  // Rời một ô đã gõ → kiểm tra ô đó, sai thì hiện dòng nhắc.
  function revalidate(field: LeadField, value: string) {
    const probe = field === "name" ? check(value, "0900000000") : check("Hợp lệ", value)
    const message = probe.ok ? undefined : probe.errors[field]
    if (value || errors[field]) setErrors((current) => ({ ...current, [field]: message }))
  }

  // Gõ đúng → dòng nhắc tự mất NGAY LÚC GÕ, không đợi rời ô: gỡ lúc rời ô thì nút gửi nhích lên đúng lúc khách
  // đang nhấn nó, trình duyệt không phát click và cú bấm bị mất (#213).
  function clearWhenFixed(field: "name" | "phone", value: string) {
    if (!errors[field]) return
    const probe = field === "name" ? check(value, "0900000000") : check("Hợp lệ", value)
    if (probe.ok || !probe.errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function again() {
    setStatus("idle")
    requestAnimationFrame(() => nameRef.current?.focus())
  }

  return (
    <div className={cn("callback-form rounded-[28px] bg-vtn-primary px-6 py-10 text-white sm:rounded-[40px] sm:px-10 sm:py-14 lg:sticky lg:top-[120px]", className)}>
      <h2 className="text-center text-[22px] font-black uppercase sm:text-[25px]">{title}</h2>

      {status === "success" ? (
        <div className="consult-modal-done mt-8 flex flex-col items-center gap-3 text-center" role="status" aria-live="polite">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-vtn-secondary">
            <Check className="h-7 w-7 text-vtn-primary" strokeWidth={4} aria-hidden="true" />
          </span>
          <p className="text-[20px] font-bold">Đã nhận!</p>
          <p className="text-[17px]">Việt Tinh Nguyên sẽ gọi bạn sớm.</p>
          {handheld ? <p className="text-[14px] text-white/85">Đang mở Zalo để bạn kết nối với tư vấn viên…</p> : null}
          <a
            href={zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex h-[50px] items-center rounded-[26px] bg-vtn-secondary px-7 text-[18px] font-black text-vtn-ink transition hover:-translate-y-0.5 hover:brightness-[.92]"
          >
            MỞ ZALO TƯ VẤN
          </a>
          <button type="button" className="text-[14px] text-white/85 underline underline-offset-4" onClick={again}>
            Gửi số khác
          </button>
        </div>
      ) : (
        <form ref={formRef} className="mt-4 space-y-4" onSubmit={handleSubmit} noValidate>
          <LeadHoneypot />
          <p className="text-center text-[15px] leading-[1.45] sm:text-[16px]">
            Để lại số điện thoại, tư vấn viên gọi lại cho bạn sớm nhất{" "}
            <span className="whitespace-nowrap">(trong giờ hành chính)</span>
          </p>
          {courseLabel && !editableCourse ? (
            <p className="mx-auto w-fit max-w-full rounded-2xl bg-white/[0.14] px-3.5 py-1.5 text-center text-[14px]">
              Khoá: <strong>{courseLabel}</strong>
            </p>
          ) : null}
          {/* Khoá gắn sẵn không có ô để focus → báo lỗi ngay dưới nhãn "Khoá: …" (role alert để screen reader đọc). */}
          {errors.course && !editableCourse ? (
            <p className="text-center text-[14px] text-white" role="alert">{errors.course}</p>
          ) : null}
          <div>
            <label htmlFor="cb-name" className="text-[18px] font-bold">Họ và tên</label>
            <input
              ref={nameRef}
              id="cb-name"
              name="name"
              autoComplete="name"
              maxLength={LEAD_MAX_LENGTH.name}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "cb-name-error" : undefined}
              onInput={(event) => clearWhenFixed("name", event.currentTarget.value)}
              onBlur={(event) => revalidate("name", event.currentTarget.value)}
              className={inputClass}
            />
            {errors.name ? <p id="cb-name-error" className="mt-1.5 text-[14px] text-white">{errors.name}</p> : null}
          </div>
          <div>
            <label htmlFor="cb-phone" className="text-[18px] font-bold">Số điện thoại</label>
            <input
              id="cb-phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "cb-phone-error" : undefined}
              onInput={(event) => {
                event.currentTarget.value = event.currentTarget.value.replace(/\D/g, "")
                clearWhenFixed("phone", event.currentTarget.value)
              }}
              onBlur={(event) => revalidate("phone", event.currentTarget.value)}
              className={inputClass}
            />
            {errors.phone ? <p id="cb-phone-error" className="mt-1.5 text-[14px] text-white">{errors.phone}</p> : null}
          </div>
          {editableCourse ? (
            <div>
              <label htmlFor="cb-course" className="text-[18px] font-bold">Khoá học đăng ký</label>
              <input
                id="cb-course"
                name="course"
                defaultValue={courseLabel ?? ""}
                maxLength={LEAD_MAX_LENGTH.course}
                aria-invalid={Boolean(errors.course)}
                aria-describedby={errors.course ? "cb-course-error" : undefined}
                className={inputClass}
              />
              {errors.course ? <p id="cb-course-error" className="mt-1.5 text-[14px] text-white">{errors.course}</p> : null}
            </div>
          ) : null}
          <button
            type="submit"
            disabled={status === "submitting"}
            className="!mt-7 flex h-[50px] w-full items-center justify-center gap-2 rounded-[26px] bg-vtn-secondary text-[18px] font-black text-vtn-ink transition hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(82,70,242,.28)] hover:brightness-[.92] active:brightness-[.86] disabled:translate-y-0 disabled:opacity-70"
          >
            {status === "submitting" ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-vtn-ink/30 border-t-vtn-ink" aria-hidden="true" />
                ĐANG GỬI…
              </>
            ) : (
              "GỌI LẠI CHO TÔI"
            )}
          </button>
          {turnstile.slot}
          <LeadConsent />
          <LeadSendError status={status} />
        </form>
      )}
    </div>
  )
}
