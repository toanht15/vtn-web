"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react"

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

export type Turnstile = {
  /**
   * Chỗ ô kiểm hiện ra khi Cloudflare cần khách tương tác — đặt `{turnstile.slot}` vào form; `null` khi tắt.
   * Khi widget ẩn (hầu hết khách) hộp bọc là `display: contents`: không chiếm chỗ, không nhận margin của
   * `space-y-*`, nên bố cục form không xê dịch. Khi ô kiểm hiện, hộp bọc thành block như một hàng của form.
   */
  slot: ReactNode
  /** Token hiện có, hoặc chờ widget cấp (tối đa TOKEN_WAIT_MS). Tắt → `undefined` ngay. */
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
  const waitersRef = useRef<((token: string | undefined) => void)[]>([])

  const settle = useCallback((token: string | undefined) => {
    tokenRef.current = token
    if (!token) return
    for (const resolve of waitersRef.current.splice(0)) resolve(token)
  }, [])

  useEffect(() => {
    if (!active || !siteKey || !container) return
    let cancelled = false
    loadTurnstile()
      .then((api) => {
        if (cancelled) return
        widgetRef.current = api.render(container, {
          sitekey: siteKey,
          action,
          appearance: "interaction-only",
          size: "flexible",
          language: "vi",
          "refresh-expired": "auto",
          callback: settle,
          "expired-callback": () => settle(undefined),
          "error-callback": () => settle(undefined),
          "before-interactive-callback": () => setInteractive(true),
          "after-interactive-callback": () => setInteractive(false),
        })
      })
      // Script bị chặn/mạng lỗi: form vẫn gửi (không token) — server đã cấu hình sẽ từ chối và form báo lỗi.
      .catch((error: unknown) => console.warn("[turnstile]", error))
    return () => {
      cancelled = true
      const widgetId = widgetRef.current
      widgetRef.current = undefined
      tokenRef.current = undefined
      setInteractive(false)
      if (widgetId) window.turnstile?.remove(widgetId)
    }
  }, [active, siteKey, action, settle, container])

  const getToken = useCallback(async () => {
    if (!active) return undefined
    if (tokenRef.current) return tokenRef.current
    return new Promise<string | undefined>((resolve) => {
      const done = (token: string | undefined) => {
        window.clearTimeout(timer)
        waitersRef.current = waitersRef.current.filter((waiter) => waiter !== done)
        resolve(token)
      }
      const timer = window.setTimeout(() => done(undefined), TOKEN_WAIT_MS)
      waitersRef.current.push(done)
    })
  }, [active])

  const reset = useCallback(() => {
    tokenRef.current = undefined
    if (widgetRef.current) window.turnstile?.reset(widgetRef.current)
  }, [])

  const slot = active ? (
    <div ref={setContainer} className={interactive ? undefined : "contents"} data-turnstile-slot="" />
  ) : null
  return { slot, getToken, reset }
}
