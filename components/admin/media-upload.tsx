"use client"

import { Upload } from "lucide-react"
import { useRouter } from "next/navigation"
import { type DragEvent, type ReactNode, useRef, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/lib/admin-kit/ui/button"
import { ACCEPT_ATTRIBUTE } from "@/lib/admin-kit/media/limits"
import { LeaveGuard } from "@/lib/admin-kit/ui/leave-guard"
import { uploadMediaAction } from "@/lib/admin/media-actions"
import { UPLOAD_LEAVE_TEXT } from "@/lib/admin/media-messages"

import { PageHeader } from "./page-header"

// Đầu màn Thư viện ảnh (#162) kèm việc tải ảnh lên: nút "Tải ảnh lên", hoặc thả file vào bất kỳ đâu trên màn. Upload lần
// lượt từng file (mỗi file một Server Action — không vượt giới hạn body). Lỗi hiện tại chỗ, theo từng file
// (docs/admin-ui.md §7); xong hết thì toast và tải lại lưới. Còn ảnh đang tải mà rời trang thì hỏi trước (#252).

export function MediaUploader({ children }: { children: ReactNode }) {
  const router = useRouter()
  const input = useRef<HTMLInputElement>(null)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [errors, setErrors] = useState<{ name: string; message: string }[]>([])
  const [dropping, setDropping] = useState(false)
  const uploading = progress !== null

  async function upload(files: File[]) {
    setErrors([])
    const failed: { name: string; message: string }[] = []
    let uploaded = 0
    for (const [index, file] of files.entries()) {
      setProgress({ done: index, total: files.length })
      const formData = new FormData()
      formData.set("file", file)
      try {
        const result = await uploadMediaAction(formData)
        if (result.ok) uploaded += 1
        else failed.push({ name: file.name, message: result.message })
      } catch {
        // Body quá giới hạn của server hay mất mạng: Server Action ném trước khi tới code kiểm tra.
        failed.push({ name: file.name, message: "Không tải lên được. Kiểm tra mạng và dung lượng ảnh (tối đa 10 MB) rồi thử lại." })
      }
    }
    setProgress(null)
    setErrors(failed)
    if (input.current) input.current.value = ""
    if (uploaded) {
      toast.success(uploaded === 1 ? "Đã tải lên 1 ảnh." : `Đã tải lên ${uploaded} ảnh.`)
      router.refresh()
    }
  }

  function onDragOver(event: DragEvent) {
    if (!event.dataTransfer.types.includes("Files")) return
    // Chặn cả khi đang tải dở: không chặn thì trình duyệt rời trang để mở file vừa thả.
    event.preventDefault()
    setDropping(!uploading)
  }

  function onDrop(event: DragEvent) {
    if (!event.dataTransfer.types.includes("Files")) return
    event.preventDefault()
    setDropping(false)
    const files = [...event.dataTransfer.files]
    if (files.length && !uploading) void upload(files)
  }

  return (
    <div
      className="relative"
      // Kéo một ảnh trong lưới cũng được trình duyệt coi là kéo file: không cho kéo, để khỏi tải trùng.
      onDragStart={(event) => event.preventDefault()}
      onDragOver={onDragOver}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropping(false)
      }}
      onDrop={onDrop}
    >
      <PageHeader title="Thư viện ảnh" hint="Ảnh ở đây chọn được trong mọi màn có ảnh. Nhận JPG, PNG, WebP, AVIF, tối đa 10 MB mỗi ảnh.">
        <input
          ref={input}
          type="file"
          accept={ACCEPT_ATTRIBUTE}
          multiple
          className="sr-only"
          aria-label="Chọn ảnh để tải lên"
          tabIndex={-1}
          onChange={(event) => {
            const files = [...(event.target.files ?? [])]
            if (files.length) void upload(files)
          }}
        />
        <Button type="button" disabled={uploading} onClick={() => input.current?.click()}>
          <Upload aria-hidden />
          {progress ? `Đang tải ${progress.done + 1}/${progress.total}…` : "Tải ảnh lên"}
        </Button>
      </PageHeader>
      {errors.length ? (
        <div role="alert" className="mt-5 rounded-[18px] border border-ad-red/40 bg-ad-s px-4.5 py-3.5 text-ad-red">
          <p className="font-bold">Không tải lên được:</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 wrap-anywhere">
            {errors.map((error) => (
              <li key={error.name}>
                <span className="font-medium">{error.name}</span>: {error.message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {children}
      {dropping ? (
        <div className="pointer-events-none absolute -inset-2 z-10 animate-ad-fade rounded-[28px] border-2 border-dashed border-ad-p bg-ad-soft/90">
          <p className="sticky top-1/2 py-10 text-center text-[21px] font-black text-ad-a">Thả ảnh vào đây để tải lên</p>
        </div>
      ) : null}
      <LeaveGuard when={uploading} text={UPLOAD_LEAVE_TEXT} />
    </div>
  )
}
