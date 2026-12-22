"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react"

import { LEAD_MESSAGES } from "@/lib/lead"
import { TURNSTILE_SCRIPT_URL, type TurnstileAction } from "@/lib/turnstile-shared"

// Widget Cloudflare Turnstile (#131) cho form Lead và Trợ lý tư vấn AI.
// - Sitekey do server đọc lúc chạy (lib/turnstile-server.ts) và app/layout.tsx đưa vào TurnstileProvider.
//   `null` = Turnstile tắt: không tải script, không render gì, getToken() trả `undefined`.
// - appearance "interaction-only": khách bình thường không thấy gì (bố cục form theo bản dựng v0.3 giữ
//   nguyên); chỉ khi Cloudflare cần khách tương tác thì ô kiểm hiện ra tại chỗ đặt `<TurnstileSlot>`.
// - Token dùng một lần: gửi xong (thành công hay không) gọi reset() để lần gửi sau có token mới.

type TurnstileRenderOptions = {
  sitekey: string
  action: TurnstileAction
  appearance: "always" | "execute" | "interaction-only"
  size: "normal" | "flexible" | "compact"
  language: string
  "refresh-expired": "auto" | "manual" | "never"
  callback: (token: string) => void
  "expired-callback": () => void
  "error-callback": () => void
  "before-interactive-callback": () => void
  "after-interactive-callback": () => void
}

type TurnstileApi = {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string | undefined
  reset: (widgetId: string) => void
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

/** Chờ token tối đa chừng này (Cloudflare có thể bắt khách bấm ô kiểm) rồi gửi không token — server từ chối. */
const TOKEN_WAIT_MS = 30_000

/**
 * Widget im lặng quá chừng này (không token, không đòi khách bấm ô kiểm) thì coi là treo và xin lại. Reset lúc mất
 * mạng thì iframe của widget không tải được mà Cloudflare KHÔNG gọi error-callback, phải ~40 giây sau mới tự phát
 * hiện (#214) — nên không chờ callback báo lỗi được.
 */
const WIDGET_STALLED_MS = 10_000

const SiteKeyContext = createContext<string | null>(null)

export function TurnstileProvider({ siteKey, children }: { siteKey: string | null; children: ReactNode }) {
  return <SiteKeyContext.Provider value={siteKey}>{children}</SiteKeyContext.Provider>
}

let scriptPromise: Promise<TurnstileApi> | undefined

/** Tải script widget một lần cho cả trang. */
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  scriptPromise ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script")
    script.src = TURNSTILE_SCRIPT_URL
    script.async = true
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile chưa sẵn sàng")))
    script.onerror = () => {
      scriptPromise = undefined
      reject(new Error("Không tải được script Turnstile"))
    }
    document.head.appendChild(script)
  })
  return scriptPromise
}

/** Lần gửi đang chờ token: `resolve` trả token, `stop` bỏ các hẹn giờ của form. */
type Waiter = { resolve: (token: string | undefined) => void; stop: () => void }

const DETACHED_CLASS = "fixed inset-x-4 top-4 z-[60] mx-auto max-w-[340px]"

/**
 * Xin một token bằng widget nằm NGOÀI form (#245): khách đã bấm gửi rồi rời form (đóng popup, đổi khoá), widget
 * của form mất theo nhưng Lead vẫn phải gửi được. Không dời được widget cũ sang: iframe đổi chỗ là tải lại từ đầu.
 * Bình thường không thấy gì; Cloudflare đòi bấm ô kiểm thì ô hiện ở đầu màn hình kèm một dòng giải thích.
 */
async function detachedToken(siteKey: string, action: TurnstileAction): Promise<string | undefined> {
  let api: TurnstileApi
  try {
    api = await loadTurnstile()
  } catch (error) {
    console.warn("[turnstile]", error)
    return undefined
  }
  const host = document.createElement("div")
  host.className = DETACHED_CLASS
  const label = document.createElement("p")
  label.className = "mb-3 text-[16px]"
  label.setAttribute("role", "status")
  const box = document.createElement("div")
  host.append(label, box)
  document.body.append(host)

  let interactive = false
  const showInteractive = (value: boolean) => {
    interactive = value
    label.textContent = value ? LEAD_MESSAGES.confirmHuman : ""
    host.className = value ? `${DETACHED_CLASS} rounded-[18px] bg-white p-4 text-vtn-ink shadow-2xl` : DETACHED_CLASS
  }

  let widgetId: string | undefined
  let timer: number | undefined
  let stalledTimer: number | undefined
  const token = await new Promise<string | undefined>((resolve) => {
    timer = window.setTimeout(() => resolve(undefined), TOKEN_WAIT_MS)
    widgetId = api.render(box, {
      sitekey: siteKey,
      action,
      appearance: "interaction-only",
      size: "flexible",
      language: "vi",
      "refresh-expired": "auto",
      callback: resolve,
      // Lỗi thì Cloudflare tự thử lại, hoặc stalledTimer xin lại; hết TOKEN_WAIT_MS mới bỏ cuộc.
      "expired-callback": () => {},
      "error-callback": () => {},
      "before-interactive-callback": () => showInteractive(true),
      "after-interactive-callback": () => showInteractive(false),
    })
    stalledTimer = window.setInterval(() => {
      if (widgetId && !interactive) api.reset(widgetId)
    }, WIDGET_STALLED_MS)
  })
  window.clearTimeout(timer)
  window.clearInterval(stalledTimer)
  if (widgetId) api.remove(widgetId)
  host.remove()
  return token
}

export type Turnstile = {
  /**
   * Chỗ ô kiểm hiện ra khi Cloudflare cần khách tương tác — đặt `{turnstile.slot}` vào form; `null` khi tắt.
   * Khi widget ẩn (hầu hết khách) hộp bọc là `display: contents`: không chiếm chỗ, không nhận margin của
   * `space-y-*`, nên bố cục form không xê dịch. Khi ô kiểm hiện, hộp bọc thành block như một hàng của form.
   */
  slot: ReactNode
  /**
   * Token hiện có, hoặc chờ widget cấp (tối đa TOKEN_WAIT_MS). Tắt → `undefined` ngay. Form Lead bị gỡ lúc đang
   * chờ thì chờ tiếp bằng widget ngoài form (`detachedToken`).
   */
  getToken: () => Promise<string | undefined>
  /** Bỏ token đã dùng, xin token mới. */
  reset: () => void
}

/**
 * Turnstile cho một form/khung chat. `enabled: false` = không render (vd Trợ lý đã qua kiểm trong phiên này).
 */
export function useTurnstile(action: TurnstileAction, enabled = true): Turnstile {
  const siteKey = useContext(SiteKeyContext)
  const active = Boolean(siteKey) && enabled
  // State (không phải ref): ô kiểm bị gỡ rồi gắn lại (form → màn "Đã nhận!" → "Gửi số khác") thì render widget lại.
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  // Cloudflare đang bắt khách bấm ô kiểm → ô hiện ra, cần khoảng cách như một hàng của form.
  const [interactive, setInteractive] = useState(false)
  const widgetRef = useRef<string | undefined>(undefined)
  const tokenRef = useRef<string | undefined>(undefined)
  const interactiveRef = useRef(false)
  /** Lúc xin token gần nhất (render/reset); 0 = lần xin đó đã báo lỗi. */
  const requestedAtRef = useRef(0)
  const waitersRef = useRef<Waiter[]>([])

  const settle = useCallback((token: string | undefined) => {
    tokenRef.current = token
    if (!token) return
    for (const waiter of waitersRef.current.splice(0)) waiter.resolve(token)
  }, [])

  const showInteractive = useCallback((value: boolean) => {
    interactiveRef.current = value
    setInteractive(value)
  }, [])

  const reset = useCallback(() => {
    tokenRef.current = undefined
    if (!widgetRef.current) return
    requestedAtRef.current = Date.now()
    window.turnstile?.reset(widgetRef.current)
  }, [])

  // Có mạng lại mà chưa có token: lần xin lúc mất mạng coi như hỏng, xin lại ngay để lần gửi sau không phải chờ.
  useEffect(() => {
    if (!active) return
    const onOnline = () => {
      if (!tokenRef.current && !interactiveRef.current) reset()
    }
    window.addEventListener("online", onOnline)
    return () => window.removeEventListener("online", onOnline)
  }, [active, reset])

  useEffect(() => {
    if (!active || !siteKey || !container) return
    let cancelled = false
    loadTurnstile()
      .then((api) => {
        if (cancelled) return
        requestedAtRef.current = Date.now()
        widgetRef.current = api.render(container, {
          sitekey: siteKey,
          action,
          appearance: "interaction-only",
          size: "flexible",
          language: "vi",
          "refresh-expired": "auto",
          callback: settle,
          "expired-callback": () => {
            // "refresh-expired": "auto" — Cloudflare tự xin token mới từ lúc này.
            requestedAtRef.current = Date.now()
            settle(undefined)
          },
          "error-callback": () => {
            requestedAtRef.current = 0
            settle(undefined)
          },
          "before-interactive-callback": () => showInteractive(true),
          "after-interactive-callback": () => showInteractive(false),
        })
      })
      // Script bị chặn/mạng lỗi: form vẫn gửi (không token) — server đã cấu hình sẽ từ chối và form báo lỗi.
      .catch((error: unknown) => console.warn("[turnstile]", error))
    return () => {
      cancelled = true
      const widgetId = widgetRef.current
      widgetRef.current = undefined
      tokenRef.current = undefined
      showInteractive(false)
      if (widgetId) window.turnstile?.remove(widgetId)
      // Chỉ form Lead: đóng Trợ lý giữa chừng thì không cần gửi tiếp câu hỏi.
      if (action !== "lead") return
      for (const waiter of waitersRef.current.splice(0)) {
        waiter.stop()
        void detachedToken(siteKey, action).then(waiter.resolve)
      }
    }
  }, [active, siteKey, action, settle, showInteractive, container])

  const getToken = useCallback(async () => {
    if (!active) return undefined
    if (tokenRef.current) return tokenRef.current
    return new Promise<string | undefined>((resolve) => {
      const stop = () => {
        window.clearTimeout(timer)
        window.clearTimeout(stalledTimer)
      }
      const waiter: Waiter = {
        stop,
        resolve: (token) => {
          stop()
          waitersRef.current = waitersRef.current.filter((other) => other !== waiter)
          resolve(token)
        },
      }
      const timer = window.setTimeout(() => waiter.resolve(undefined), TOKEN_WAIT_MS)
      // Widget treo → xin lại, thay vì chờ hết TOKEN_WAIT_MS rồi gửi không token.
      let stalledTimer: number | undefined
      const retryWhenStalled = () => {
        const silentFor = Date.now() - requestedAtRef.current
        if (silentFor >= WIDGET_STALLED_MS && !interactiveRef.current) reset()
        const next = Math.max(WIDGET_STALLED_MS - (Date.now() - requestedAtRef.current), 1_000)
        stalledTimer = window.setTimeout(retryWhenStalled, next)
      }
      waitersRef.current.push(waiter)
      retryWhenStalled()
    })
  }, [active, reset])

  const slot = active ? (
    <div ref={setContainer} className={interactive ? undefined : "contents"} data-turnstile-slot="" />
  ) : null
  return { slot, getToken, reset }
}
