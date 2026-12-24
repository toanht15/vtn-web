"use client"

import { type ComponentType, useEffect, useState } from "react"

import { useSiteSettings } from "@/components/site/site-settings"
import { useDialogFocus } from "@/components/site/use-dialog-focus"
import { telHref } from "@/lib/contact"

// Hộp thoại tải sau (Trợ lý, xem nhanh bài viết): mã của chúng không nằm trong lần tải đầu mà tải ngầm khi trang đã xong
// (`useIdlePreload`), nên bấm nút thường mở ngay. Bấm sớm hơn thì thấy "Đang mở…"; tải hỏng thì có nút Tải lại trang và
// hotline, trang không vỡ (vì vậy không dùng next/dynamic: lỗi tải của nó ném ra error boundary, mất cả trang).
//
// Không thử lại tại chỗ được: bộ nạp của Turbopack nhớ luôn lần tải hỏng, chỉ tải lại trang mới xoá. Cũng vì thế popup
// Nhận tư vấn KHÔNG tải sau: một lần chớp mạng không được làm mất chỗ khách để lại số điện thoại.

type Closable = { onClose: () => void }

export function onDemandDialog<P extends Closable>(load: () => Promise<ComponentType<P>>) {
  let ready: ComponentType<P> | null = null
  let loading: Promise<ComponentType<P>> | null = null

  function fetchOnce(): Promise<ComponentType<P>> {
    return (loading ??= load().then((component) => (ready = component)))
  }

  function OnDemandDialog(props: P) {
    const [Loaded, setLoaded] = useState<ComponentType<P> | null>(() => ready)
    const [failed, setFailed] = useState(false)

    useEffect(() => {
      if (Loaded) return
      let gone = false
      fetchOnce().then(
        (component) => gone || setLoaded(() => component),
        () => gone || setFailed(true),
      )
      return () => {
        gone = true
      }
    }, [Loaded])

    if (Loaded) return <Loaded {...props} />
    return <OpeningDialog failed={failed} onClose={props.onClose} />
  }

  return { Dialog: OnDemandDialog, preload: () => void fetchOnce().catch(() => {}) }
}

function OpeningDialog({ failed, onClose }: Closable & { failed: boolean }) {
  const { hotline } = useSiteSettings().companyInfo
  const dialogRef = useDialogFocus<HTMLDivElement>(true, onClose)
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="consult-modal-backdrop absolute inset-0 bg-black/55" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={failed ? "Chưa mở được" : "Đang mở"}
        tabIndex={-1}
        className="relative max-w-[420px] rounded-[25px] bg-white px-8 py-6 text-center text-[16px] text-vtn-ink outline-none"
      >
        {failed ? (
          <>
            <p role="alert">
              Chưa mở được. Kiểm tra kết nối mạng rồi tải lại trang, hoặc gọi{" "}
              <a href={telHref(hotline)} className="font-bold text-vtn-primary underline underline-offset-4">
                {hotline}
              </a>
              .
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button type="button" onClick={() => window.location.reload()} className="h-11 rounded-[26px] bg-vtn-primary px-6 font-black text-white transition hover:brightness-[.92]">
                Tải lại trang
              </button>
              <button type="button" onClick={onClose} className="h-11 rounded-[26px] border border-vtn-primary px-6 font-black text-vtn-primary transition hover:bg-vtn-bg">
                Đóng
              </button>
            </div>
          </>
        ) : (
          <p role="status">Đang mở…</p>
        )}
      </div>
    </div>
  )
}

/** Sau khi trang tải xong chừng này mới tải ngầm, để không giành mạng với ảnh khách đang nhìn. */
const IDLE_DELAY_MS = 2000

/** Tải ngầm mã của hộp thoại khi trang đã xong việc. Khách bật Tiết kiệm dữ liệu thì chỉ tải khi bấm. */
export function useIdlePreload(preload: () => void) {
  useEffect(() => {
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return
    let timer: number | undefined
    const start = () => {
      timer = window.setTimeout(preload, IDLE_DELAY_MS)
    }
    if (document.readyState === "complete") start()
    else window.addEventListener("load", start, { once: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("load", start)
    }
  }, [preload])
}
