"use client"

import { ArrowDown, ArrowUp, GripVertical, ImageIcon, Plus, X } from "lucide-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MediaPickerDialog, type PickerImage } from "@/lib/admin-kit/ui/media-picker"
import { type JournalPhoto, movePhoto } from "@/lib/admin/entities/journal-schema"
import { photoKey } from "@/lib/db/journal-entities"
import { cn } from "@/lib/utils"

import { useMediaLibrary } from "./media-field"

// Bộ ảnh của Nhật ký lớp học (#167, docs/admin-ui.md §4 "Danh sách con"): ảnh chọn từ Thư viện ảnh (không upload
// trong form), đổi thứ tự bằng kéo thả — hoặc nút Lên / Xuống cho bàn phím —, bỏ từng ảnh. Thứ tự ở đây là thứ tự
// trên trang `/lop-hoc-thuc-te/<slug>`; ảnh đầu tiên là ảnh đại diện. Mỗi ảnh có ô mô tả (alt) riêng (#197): bắt
// buộc với ảnh Thư viện khi Xuất bản, lỗi hiện ngay dưới ô của đúng ảnh (`errors["photos.<i>.alt"]`).

const fileName = (path: string) => path.split("/").pop() ?? path

export function PhotoAlbumField({
  value,
  onChange,
  errors,
  max,
}: {
  value: readonly JournalPhoto[]
  onChange(value: JournalPhoto[]): void
  /** Lỗi của form: `photos` (cả bộ ảnh) và `photos.<i>.alt` (từng ảnh). */
  errors: Readonly<Record<string, string | undefined>>
  max: number
}) {
  const itemError = (index: number) => errors[`photos.${index}.alt`]
  // Lỗi chung chỉ hiện khi không ảnh nào có lỗi riêng (lỗi riêng đã nằm ở đúng ảnh).
  const hasItemErrors = Object.keys(errors).some((key) => key.startsWith("photos.") && errors[key])
  const error = hasItemErrors ? undefined : errors.photos
  const library = useMediaLibrary()
  const { resolve } = library
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  // Ảnh Thư viện đã đọc (tên file, ảnh thu nhỏ), theo id. null = ảnh không còn trong thư viện.
  const [images, setImages] = useState<Record<string, PickerImage | null>>({})
  const [dragging, setDragging] = useState<number | null>(null)
  const [over, setOver] = useState<number | null>(null)

  const missing = value.flatMap((photo) => ("mediaId" in photo && !(photo.mediaId in images) ? [photo.mediaId] : []))
  const missingKey = missing.join(",")
  useEffect(() => {
    if (!missingKey) return
    let alive = true
    void Promise.all(missingKey.split(",").map(async (id) => [id, await resolve(id)] as const)).then((entries) => {
      if (alive) setImages((current) => ({ ...current, ...Object.fromEntries(entries) }))
    })
    return () => {
      alive = false
    }
  }, [missingKey, resolve])

  const move = (from: number, to: number) => {
    setNotice(null)
    onChange(movePhoto(value, from, to))
  }

  const describe = (photo: JournalPhoto) => {
    if ("path" in photo) return { name: fileName(photo.path), note: "Ảnh có sẵn của site", thumb: photo.path, gone: false }
    const image = images[photo.mediaId]
    if (image === undefined) return { name: "Đang tải ảnh…", note: "", thumb: null, gone: false }
    if (image === null) return { name: "Ảnh không còn trong Thư viện ảnh", note: "Bỏ ảnh này.", thumb: null, gone: true }
    return { name: image.filename, note: `${image.width} × ${image.height}`, thumb: image.thumbUrl, gone: false }
  }

  return (
    <fieldset className="space-y-3" data-field="photos">
      <legend className="text-sm font-medium text-vtn-ink">Bộ ảnh</legend>
      <p className="text-xs text-neutral-500">
        Kéo thả (hoặc bấm Lên / Xuống) để đổi thứ tự — trang nhật ký hiện ảnh đúng thứ tự này. Ảnh đầu tiên là ảnh đại diện
        ở “Lớp học gần đây” và khi chia sẻ link. Tối đa {max} ảnh.
      </p>

      {value.length ? (
        <ol aria-label="Ảnh trong bộ ảnh" className={cn("space-y-2 rounded-lg border bg-white p-2", error ? "border-vtn-accent-ink" : "border-neutral-200")}>
          {value.map((photo, index) => {
            const info = describe(photo)
            const n = index + 1
            const altError = itemError(index)
            const altId = `photo-alt-${index}`
            return (
              <li
                key={photoKey(photo)}
                aria-label={`Ảnh ${n}: ${info.name}`}
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "move"
                  event.dataTransfer.setData("text/plain", String(index))
                  setDragging(index)
                }}
                onDragOver={(event) => {
                  event.preventDefault()
                  event.dataTransfer.dropEffect = "move"
                  setOver(index)
                }}
                onDragLeave={() => setOver((current) => (current === index ? null : current))}
                onDrop={(event) => {
                  event.preventDefault()
                  const from = dragging ?? Number(event.dataTransfer.getData("text/plain"))
                  setDragging(null)
                  setOver(null)
                  if (Number.isInteger(from)) move(from, index)
                }}
                onDragEnd={() => {
                  setDragging(null)
                  setOver(null)
                }}
                className={cn(
                  "flex items-start gap-3 rounded-md border p-2",
                  over === index && dragging !== index ? "border-vtn-primary bg-vtn-primary/5" : "border-transparent",
                  dragging === index && "opacity-50",
                )}
              >
                <GripVertical aria-hidden className="size-4 shrink-0 cursor-grab text-neutral-400" />
                <span className="w-6 shrink-0 text-right text-sm font-medium text-neutral-600">{n}</span>
                <span className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded bg-neutral-100">
                  {info.thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element -- ảnh thu nhỏ đã nén sẵn / ảnh tĩnh có sẵn
                    <img src={info.thumb} alt="" className="max-h-full max-w-full object-contain" draggable={false} />
                  ) : (
                    <ImageIcon aria-hidden className="size-5 text-neutral-400" />
                  )}
                </span>
                <span className="min-w-0 flex-1 text-sm">
                  <span className={cn("block truncate font-medium", info.gone ? "text-vtn-accent-ink" : "text-vtn-ink")} title={info.name}>
                    {info.name}
                  </span>
                  <span className="block text-xs text-neutral-500">
                    {index === 0 ? "Ảnh đại diện" : null}
                    {index === 0 && info.note ? " · " : null}
                    {info.note}
                  </span>
                  <span className="mt-2 block space-y-1">
                    <label htmlFor={altId} className="block text-xs font-medium text-neutral-700">
                      Mô tả ảnh {n} (alt){"path" in photo ? " — để trống thì site dùng “<tiêu đề> — ảnh N”" : null}
                    </label>
                    <Input
                      id={altId}
                      value={photo.alt ?? ""}
                      placeholder="Ví dụ: Học viên lớp K37 nhận chứng chỉ"
                      aria-invalid={altError ? true : undefined}
                      aria-describedby={altError ? `${altId}-error` : undefined}
                      draggable={false}
                      onDragStart={(event) => {
                        // Bôi chữ trong ô không được kéo cả ảnh đi.
                        event.preventDefault()
                        event.stopPropagation()
                      }}
                      onChange={(event) => onChange(value.map((item, i) => (i === index ? { ...item, alt: event.target.value } : item)))}
                      className="h-8 text-sm"
                    />
                    {altError ? (
                      <span id={`${altId}-error`} className="block text-xs font-medium text-vtn-accent-ink">
                        {altError}
                      </span>
                    ) : null}
                  </span>
                </span>
                <span className="flex shrink-0 gap-1">
                  <Button type="button" variant="ghost" size="icon" aria-label={`Đưa ảnh ${n} lên`} disabled={index === 0} onClick={() => move(index, index - 1)}>
                    <ArrowUp aria-hidden />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Đưa ảnh ${n} xuống`}
                    disabled={index === value.length - 1}
                    onClick={() => move(index, index + 1)}
                  >
                    <ArrowDown aria-hidden />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Bỏ ảnh ${n}`}
                    className="text-vtn-accent-ink hover:text-vtn-accent-ink"
                    onClick={() => {
                      setNotice(null)
                      onChange(value.filter((_, i) => i !== index))
                    }}
                  >
                    <X aria-hidden />
                  </Button>
                </span>
              </li>
            )
          })}
        </ol>
      ) : (
        <p className={cn("rounded-lg border border-dashed bg-white p-4 text-sm text-neutral-600", error ? "border-vtn-accent-ink" : "border-neutral-300")}>
          Chưa có ảnh nào. Nhật ký cần ít nhất một ảnh mới Xuất bản được.
        </p>
      )}
      {error ? <p className="text-xs font-medium text-vtn-accent-ink">{error}</p> : null}
      {notice ? (
        <p role="status" className="text-xs text-neutral-600">
          {notice}
        </p>
      ) : null}

      <Button type="button" variant="outline" size="sm" disabled={value.length >= max} onClick={() => setOpen(true)}>
        <Plus aria-hidden />
        Thêm ảnh từ Thư viện
      </Button>

      <MediaPickerDialog
        search={library.search}
        libraryHref={library.libraryHref}
        open={open}
        onOpenChange={setOpen}
        onPick={(image) => {
          setOpen(false)
          if (value.some((photo) => "mediaId" in photo && photo.mediaId === image.id)) {
            setNotice(`Ảnh “${image.filename}” đã có trong bộ ảnh.`)
            return
          }
          setImages((current) => ({ ...current, [image.id]: image }))
          setNotice(null)
          onChange([...value, { mediaId: image.id, alt: "" }])
        }}
      />
    </fieldset>
  )
}
