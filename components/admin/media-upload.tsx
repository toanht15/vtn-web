"use client"

import { Upload } from "lucide-react"
import { useRouter } from "next/navigation"
import { useRef, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { ACCEPT_ATTRIBUTE } from "@/lib/admin-kit/media/limits"
import { LeaveGuard } from "@/lib/admin-kit/ui/leave-guard"
import { uploadMediaAction } from "@/lib/admin/media-actions"
import { UPLOAD_LEAVE_TEXT } from "@/lib/admin/media-messages"

// Nút "Tải ảnh lên" của Thư viện ảnh (#162): chọn một hay nhiều file, upload lần lượt từng file (mỗi file một
// Server Action — không vượt giới hạn body). Lỗi hiện tại chỗ, theo từng file (docs/admin-ui.md §7); xong
// hết thì toast và tải lại lưới. Còn ảnh đang tải mà rời trang thì hỏi trước (#252).

export function MediaUploadButton() {
  const router = useRouter()
  const input = useRef<HTMLInputElement>(null)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [errors, setErrors] = useState<{ name: string; message: string }[]>([])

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

  return (
    <div className="flex flex-col items-end gap-2">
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
      <Button type="button" disabled={progress !== null} onClick={() => input.current?.click()}>
        <Upload aria-hidden className="size-4" />
        {progress ? `Đang tải ${progress.done + 1}/${progress.total}…` : "Tải ảnh lên"}
      </Button>
      <p className="text-xs text-neutral-500">JPG, PNG, WebP, AVIF · tối đa 10 MB</p>
      {errors.length ? (
        <div role="alert" className="w-full max-w-md rounded-lg border border-vtn-accent/40 bg-vtn-accent/5 p-3 text-sm text-vtn-accent-ink">
          <p className="font-medium">Không tải lên được:</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {errors.map((error) => (
              <li key={error.name}>
                <span className="font-medium">{error.name}</span>: {error.message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <LeaveGuard when={progress !== null} text={UPLOAD_LEAVE_TEXT} />
    </div>
  )
}
