"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import { Check, X } from "lucide-react"

import { useDialogFocus } from "@/components/site/use-dialog-focus"
import { useVisibleViewport } from "@/components/site/use-visible-viewport"
import { LeadConsent, useConsentShownAt } from "@/components/site/lead-consent"
import { LeadHoneypot } from "@/components/site/lead-honeypot"
import { useSiteSettings } from "@/components/site/site-settings"
import { useTurnstile } from "@/components/site/turnstile"
import { telHref } from "@/lib/contact"
import { LEAD_HONEYPOT, LEAD_MAX_LENGTH, LEAD_MESSAGES, LEAD_SEND_TIMEOUT_MS, leadSource, validateLead, type Lead, type LeadField } from "@/lib/lead"
import { TURNSTILE_FIELD } from "@/lib/turnstile-shared"
import { cn } from "@/lib/utils"

// POPUP-FORM · Popup "Nhận tư vấn ngay" — một cách thu Lead (CONTEXT.md → Lead, ADR-0007).

export type ConsultOptions = {
  /** Khoá điền sẵn theo nút đã bấm. */
  course?: string
  /** Vị trí nút, ghép vào Nguồn của Lead (vd "Chân trang"). */
  position?: string
  /** Bài/khoá đang xem, ghép vào Nguồn. */
  item?: string
}

type ConsultModalContextType = {
  /** Gọi trực tiếp làm onClick cũng được — sự kiện click bị bỏ qua. */
  openModal: (options?: ConsultOptions | unknown) => void
  /** Lead gửi lỗi mà form không còn trên trang để báo (#245). */
  reportUnsent: (result: LeadSendResult) => void
}

const ConsultModalContext = createContext<ConsultModalContextType>({ openModal: () => {}, reportUnsent: () => {} })

export function useConsultModal() {
  return useContext(ConsultModalContext)
}

function toOptions(value: unknown): ConsultOptions {
  if (!value || typeof value !== "object" || "nativeEvent" in value || "preventDefault" in value) return {}
  return value as ConsultOptions
}

export function ConsultModalProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConsultOptions | null>(null)
  const [unsent, setUnsent] = useState<LeadSendResult | null>(null)

  return (
    <ConsultModalContext.Provider value={{ openModal: (value) => setOptions(toOptions(value)), reportUnsent: setUnsent }}>
      {children}
      {options && <ConsultModalUI options={options} onClose={() => setOptions(null)} />}
      {unsent && <UnsentNotice result={unsent} onClose={() => setUnsent(null)} />}
    </ConsultModalContext.Provider>
  )
}

/** Thông báo ở đầu màn hình: Lead chưa gửi được mà khách đã rời form (#245). Ở lại tới khi khách đóng. */
function UnsentNotice({ result, onClose }: { result: LeadSendResult; onClose: () => void }) {
  const { hotline } = useSiteSettings().companyInfo
  return (
    <div
      className="fixed inset-x-4 top-4 z-[60] mx-auto flex max-w-[480px] items-start gap-3 rounded-[18px] bg-white p-4 text-[16px] leading-[1.45] text-vtn-ink shadow-2xl"
      role="alert"
    >
      <p className="flex-1">
        <strong className="text-vtn-accent-ink">{LEAD_MESSAGES.unsent}</strong>{" "}
        {result === "rate-limited" ? LEAD_MESSAGES.rateLimited : "Vui lòng gửi lại"}
        {result === "rate-limited" ? " Hoặc gọi " : " hoặc gọi "}
        <a href={telHref(hotline)} className="font-bold text-vtn-primary underline underline-offset-4">
          {hotline}
        </a>
        .
      </p>
      <button
        type="button"
        className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-vtn-ink transition hover:bg-vtn-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary"
        onClick={onClose}
        aria-label="Đóng thông báo"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

type Status = "idle" | "submitting" | "success" | "failed" | "rate-limited"

/** Kết quả gửi Lead: đã ghi, vượt rate-limit theo IP (429, #130), hoặc lỗi khác. */
export type LeadSendResult = "success" | "rate-limited" | "failed"

/**
 * Gửi Lead tới /api/lead. `honeypot` là giá trị ô bẫy bot của form
 * (`LeadHoneypot`) — khách thật luôn để trống, máy chủ quyết định bỏ qua nếu ô có giá trị.
 * `consentShownAt`: lúc form hiện ra (`useConsentShownAt`), bằng chứng đồng ý (D22).
 * `turnstileToken`: token Cloudflare Turnstile của form (#131); `undefined` khi Turnstile tắt.
 * Quá `LEAD_SEND_TIMEOUT_MS` không có trả lời thì coi là lỗi (#247).
 */
async function sendLead(
  lead: Lead,
  honeypot: string,
  consentShownAt: string,
  turnstileToken?: string,
): Promise<LeadSendResult> {
  // Không dùng AbortSignal.timeout: Safari trước 16 chưa có, gọi là lỗi và không gửi được Lead nào.
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), LEAD_SEND_TIMEOUT_MS)
  try {
    const response = await fetch("/api/lead", {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...lead, [LEAD_HONEYPOT]: honeypot, consentShownAt, [TURNSTILE_FIELD]: turnstileToken }),
    })
    if (response.ok) return "success"
    return response.status === 429 ? "rate-limited" : "failed"
  } catch {
    return "failed"
  } finally {
    window.clearTimeout(timer)
  }
}

/**
 * Gửi Lead kèm token Turnstile cho mọi form Lead; đặt `turnstileSlot` dưới nút gửi. Khách rời form lúc đang gửi thì
 * việc gửi vẫn chạy tiếp, và nếu lỗi thì báo bằng `UnsentNotice` vì form không còn trên trang (#245).
 */
export function useSendLead() {
  const { reportUnsent } = useConsultModal()
  const { slot, getToken, reset } = useTurnstile("lead")
  const mountedRef = useRef(false)
  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const send = useCallback(
    async (lead: Lead, honeypot: string, consentShownAt: string): Promise<LeadSendResult> => {
      const result = await sendLead(lead, honeypot, consentShownAt, await getToken())
      reset()
      if (result !== "success" && !mountedRef.current) reportUnsent(result)
      return result
    },
    [getToken, reset, reportUnsent],
  )
  return { send, turnstileSlot: slot }
}

/** Dòng báo lỗi dưới nút gửi, dùng chung cho mọi form Lead. */
export function LeadSendError({ status }: { status: string }) {
  if (status !== "failed" && status !== "rate-limited") return null
  return (
    <p className="text-center text-[14px] text-white" role="alert">
      {status === "rate-limited" ? LEAD_MESSAGES.rateLimited : LEAD_MESSAGES.sendFailed}
    </p>
  )
}

const inputClass =
  "mt-2 h-[50px] w-full rounded-[15px] border border-white bg-transparent px-[18px] text-[18px] text-white outline-none transition placeholder:text-white/50 hover:bg-white/[0.06] focus-visible:ring-[3px] focus-visible:ring-vtn-secondary aria-[invalid=true]:border-vtn-accent aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-vtn-accent"

function ConsultModalUI({ options, onClose }: { options: ConsultOptions; onClose: () => void }) {
  const pathname = usePathname()
  const [gender, setGender] = useState("")
  const [status, setStatus] = useState<Status>("idle")
  const consentShownAt = useConsentShownAt()
  const [errors, setErrors] = useState<Partial<Record<LeadField, string>>>({})
  const formRef = useRef<HTMLFormElement>(null)
  const { send, turnstileSlot } = useSendLead()
  const nameInputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useDialogFocus<HTMLDivElement>(true, onClose, { initialFocusRef: nameInputRef })
  // Bàn phím ảo bật → popup co lại vừa phần màn hình còn thấy, cuộn bên trong (cùng cách với Trợ lý AI).
  const viewport = useVisibleViewport()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === "submitting") return
    const form = new FormData(event.currentTarget)
    const field = (name: string) => String(form.get(name) ?? "")
    const validation = validateLead({
      name: field("name"),
      phone: field("phone"),
      birthday: field("birthday"),
      gender,
      email: field("email"),
      course: field("course"),
      source: leadSource(pathname ?? "/", options.position ?? "Nút Nhận tư vấn ngay", options.item),
    })
    if (!validation.ok) {
      setErrors(validation.errors)
      // Con trỏ nhảy vào ô sai đầu tiên; dữ liệu đã gõ được giữ nguyên.
      const first = (["name", "phone", "course", "email"] as const).find((key) => validation.errors[key])
      formRef.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus()
      return
    }
    setErrors({})
    setStatus("submitting")
    const result = await send(validation.lead, field(LEAD_HONEYPOT), consentShownAt())
    setStatus(result)
  }

  // Gõ đúng → dòng nhắc tự mất NGAY LÚC GÕ, không đợi rời ô: gỡ lúc rời ô thì nút gửi nhích lên đúng lúc khách
  // đang nhấn nó, trình duyệt không phát click và cú bấm bị mất (#213).
  function revalidate(name: LeadField, value: string) {
    if (!errors[name]) return
    const probe = validateLead({ name: "Hợp lệ", phone: "0900000000", source: "-", [name]: value })
    if (probe.ok || !probe.errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const errorText = (name: LeadField) =>
    errors[name] ? (
      <p id={`cm-${name}-error`} className="mt-1.5 text-[14px] text-white">
        {errors[name]}
      </p>
    ) : null

  return (
    <div
      className="consult-modal fixed inset-x-0 top-0 z-50 flex h-dvh items-center justify-center p-4"
      style={viewport ? { top: viewport.visibleTop, height: viewport.visibleHeight } : undefined}
    >
      <div className="consult-modal-backdrop absolute inset-0 bg-black/55" onClick={onClose} />
      <div
        ref={dialogRef}
        className="consult-modal-box relative max-h-full w-full max-w-[642px] overflow-y-auto overscroll-contain rounded-[28px] bg-vtn-primary px-6 py-10 text-white shadow-2xl sm:rounded-[40px] sm:px-10 sm:py-14"
        role="dialog"
        aria-modal="true"
        aria-labelledby="consult-modal-title"
        tabIndex={-1}
      >
        <button
          type="button"
          className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-white/40 text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-secondary"
          onClick={onClose}
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 id="consult-modal-title" className="text-center text-[22px] font-black uppercase sm:text-[25px]">
          Nhận tư vấn ngay
        </h2>

        {status === "success" ? (
          <div className="consult-modal-done mt-8 flex flex-col items-center gap-3 text-center" role="status" aria-live="polite">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-vtn-secondary">
              <Check className="h-7 w-7 text-vtn-primary" strokeWidth={4} aria-hidden="true" />
            </span>
            <p className="text-[20px] font-bold">Đã nhận!</p>
            <p className="text-[17px]">Việt Tinh Nguyên sẽ gọi bạn sớm.</p>
            <button
              type="button"
              className="mt-4 h-[50px] rounded-[26px] bg-vtn-secondary px-8 text-[18px] font-black text-vtn-ink transition hover:-translate-y-0.5 hover:brightness-[.92]"
              onClick={onClose}
            >
              ĐÓNG
            </button>
          </div>
        ) : (
          <form ref={formRef} className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
            <LeadHoneypot />
            <div>
              <label htmlFor="cm-name" className="text-[18px] font-bold">Họ và tên</label>
              <input
                ref={nameInputRef}
                id="cm-name"
                name="name"
                autoComplete="name"
                maxLength={LEAD_MAX_LENGTH.name}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "cm-name-error" : undefined}
                onInput={(event) => revalidate("name", event.currentTarget.value)}
                className={inputClass}
              />
              {errorText("name")}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cm-birthday" className="text-[18px] font-bold">Ngày tháng năm sinh</label>
                <input id="cm-birthday" name="birthday" type="date" autoComplete="bday" className={cn(inputClass, "[color-scheme:dark]")} />
              </div>
              <div>
                <span id="cm-gender-label" className="text-[18px] font-bold">Giới tính</span>
                <div className="mt-2 grid h-[50px] grid-cols-2 rounded-[15px] border border-white p-1" role="radiogroup" aria-labelledby="cm-gender-label">
                  {["Nam", "Nữ"].map((item) => (
                    <button
                      type="button"
                      key={item}
                      role="radio"
                      aria-checked={gender === item}
                      className={cn(
                        "rounded-[11px] text-[16px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-secondary",
                        gender === item ? "bg-vtn-secondary text-vtn-ink" : "text-white hover:bg-white/10",
                      )}
                      onClick={() => setGender((current) => (current === item ? "" : item))}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="cm-phone" className="text-[18px] font-bold">Số điện thoại</label>
              <input
                id="cm-phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "cm-phone-error" : undefined}
                // Ô SĐT chỉ nhận chữ số.
                onInput={(event) => {
                  event.currentTarget.value = event.currentTarget.value.replace(/\D/g, "")
                  revalidate("phone", event.currentTarget.value)
                }}
                className={inputClass}
              />
              {errorText("phone")}
            </div>

            <div>
              <label htmlFor="cm-course" className="text-[18px] font-bold">Khoá học đăng ký</label>
              <input
                id="cm-course"
                name="course"
                defaultValue={options.course ?? ""}
                maxLength={LEAD_MAX_LENGTH.course}
                aria-invalid={Boolean(errors.course)}
                aria-describedby={errors.course ? "cm-course-error" : undefined}
                onInput={(event) => revalidate("course", event.currentTarget.value)}
                className={inputClass}
              />
              {errorText("course")}
            </div>

            <div>
              <label htmlFor="cm-email" className="text-[18px] font-bold">Email</label>
              <input
                id="cm-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                maxLength={LEAD_MAX_LENGTH.email}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "cm-email-error" : undefined}
                onInput={(event) => revalidate("email", event.currentTarget.value)}
                className={inputClass}
              />
              {errorText("email")}
            </div>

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
                "NHẬN TƯ VẤN NGAY"
              )}
            </button>
            {turnstileSlot}
            <LeadConsent />
            <LeadSendError status={status} />
          </form>
        )}
      </div>
    </div>
  )
}
