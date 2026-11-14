"use client"

import { createContext, useContext, useRef, useState, type ReactNode } from "react"
import { X } from "lucide-react"

import { CallbackForm } from "@/components/site/callback-form"
import { useDialogFocus } from "@/components/site/use-dialog-focus"
import { leadSource } from "@/lib/lead"

// CLASS-FORM · mọi nút "Nhận tư vấn" trên trang Lớp học thực tế mở form ngắn:
// Họ và tên · Số điện thoại · Khoá học đăng ký (tự điền, sửa tay được).
// Nguồn tự ghi: "Lớp học thực tế · <vị trí nút> · <bài>" — khách không thấy.

type Request = { position: string; item?: string; course?: string }
type ClassConsultContextType = { open: (request: Request) => void }

const ClassConsultContext = createContext<ClassConsultContextType | null>(null)

/**
 * Mở form tư vấn của trang. `course` là khoá tự điền; không truyền thì dùng khoá đang lọc
 * (nếu trang đang lọc một khoá), còn lại để trống.
 */
export function useClassConsult() {
  const context = useContext(ClassConsultContext)
  return (position: string, item?: string, course?: string) => context?.open({ position, item, course })
}

export function ClassConsultProvider({ children, defaultCourse }: { children: ReactNode; defaultCourse?: string }) {
  const [request, setRequest] = useState<Request | null>(null)
  return (
    <ClassConsultContext.Provider value={{ open: (next) => setRequest({ ...next, course: next.course ?? defaultCourse }) }}>
      {children}
      {request ? <ClassConsultModal request={request} onClose={() => setRequest(null)} /> : null}
    </ClassConsultContext.Provider>
  )
}

function ClassConsultModal({ request, onClose }: { request: Request; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useDialogFocus<HTMLDivElement>(true, onClose, { initialFocusRef: closeRef })
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="consult-modal-backdrop absolute inset-0 bg-black/55" onClick={onClose} />
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label="Nhận tư vấn" tabIndex={-1} className="consult-modal-box relative max-h-[calc(100dvh-32px)] w-full max-w-[560px] overflow-y-auto rounded-[28px] sm:rounded-[40px]">
        <button
          ref={closeRef}
          type="button"
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/40 text-white transition hover:bg-white/10"
          onClick={onClose}
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>
        <CallbackForm
          title="Nhận tư vấn"
          editableCourse
          courseLabel={request.course}
          source={leadSource("/lop-hoc-thuc-te", request.position, request.item)}
          className="lg:static"
        />
      </div>
    </div>
  )
}
