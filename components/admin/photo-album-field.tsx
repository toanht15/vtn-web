"use client"

import { ArrowDown, ArrowUp, GripVertical, ImageIcon, Plus, X } from "lucide-react"
import { type MouseEvent, type PointerEvent, useEffect, useRef, useState } from "react"

import { Button } from "@/lib/admin-kit/ui/button"
import { Input } from "@/lib/admin-kit/ui/input"
import { MediaPickerDialog, type PickerImage } from "@/lib/admin-kit/ui/media-picker"
import { type JournalPhoto, movePhoto } from "@/lib/admin/entities/journal-schema"
import { photoKey } from "@/lib/db/journal-entities"
import { cn } from "@/lib/utils"

import { useMediaLibrary } from "./media-field"

// Bộ ảnh của Nhật ký lớp học (#167, docs/admin-ui.md §4 "Danh sách con"): ảnh chọn từ Thư viện ảnh (không upload
// trong form), đổi thứ tự, bỏ từng ảnh. Thứ tự ở đây là thứ tự trên trang `/lop-hoc-thuc-te/<slug>`; ảnh đầu tiên là
// ảnh đại diện. Mỗi ảnh có ô mô tả (alt) riêng (#197): bắt buộc với ảnh Thư viện khi Xuất bản, lỗi hiện ngay dưới ô
// của đúng ảnh (`errors["photos.<i>.alt"]`).
//
// Đổi thứ tự có ba cách: chuột kéo cả dòng (HTML5 drag & drop); ngón tay kéo ở tay nắm (pointer event, vì trình duyệt
// điện thoại không kéo thả HTML5 được ổn định); bàn phím và mọi người còn lại dùng nút Lên / Xuống, hoặc phím mũi tên
// khi đang ở tay nắm.

/** Ngón tay gần mép màn hình tới mức này (px) thì trang tự cuộn khi đang kéo. Đáy điện thoại có thanh Lưu và menu cao 180px. */
const SCROLL_EDGE = 180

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
  // Chỗ sẽ thả khi đang kéo bằng ngón tay; null = không kéo. Khác null thì chặn kéo thả HTML5 (Android bật nó khi nhấn giữ).
  const touchTarget = useRef<number | null>(null)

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

  /** Đổi chỗ từ một nút trong dòng, rồi trả focus về đúng nút (dòng chuyển chỗ, hoặc nút vừa mờ, là mất focus). */
  const moveFrom = (button: HTMLButtonElement, from: number, to: number) => {
    if (to < 0 || to >= value.length) return
    move(from, to)
    requestAnimationFrame(() => (button.disabled ? button.closest("li")?.querySelector<HTMLElement>("[data-handle]") : button)?.focus())
  }

  const endDrag = () => {
    touchTarget.current = null
    setDragging(null)
    setOver(null)
  }

  /** Tay nắm: ngón tay (hoặc bút) kéo dòng tới chỗ mới; chuột đã có kéo thả của cả dòng. */
  const touchHandle = (index: number) => ({
    onPointerDown(event: PointerEvent<HTMLButtonElement>) {
      if (event.pointerType === "mouse") return
      event.currentTarget.setPointerCapture(event.pointerId)
      touchTarget.current = index
      setDragging(index)
      setOver(index)
    },
    onPointerMove(event: PointerEvent<HTMLButtonElement>) {
      if (touchTarget.current === null) return
      // Dò cả lớp dưới: ngón tay có thể đang ở trên thanh Lưu dính đáy.
      const row = document.elementsFromPoint(event.clientX, event.clientY).find((el) => el.matches("[data-photo-index]")) as HTMLElement | undefined
      if (row) {
        touchTarget.current = Number(row.dataset.photoIndex)
        setOver(touchTarget.current)
      }
      if (event.clientY < SCROLL_EDGE) window.scrollBy(0, -14)
      else if (event.clientY > window.innerHeight - SCROLL_EDGE) window.scrollBy(0, 14)
    },
    onPointerUp() {
      if (touchTarget.current === null) return
      move(index, touchTarget.current)
      endDrag()
    },
    onPointerCancel: endDrag,
  })

  const describe = (photo: JournalPhoto) => {
    if ("path" in photo) return { name: fileName(photo.path), note: "Ảnh có sẵn của site", thumb: photo.path, gone: false }
    const image = images[photo.mediaId]
    if (image === undefined) return { name: "Đang tải ảnh…", note: "", thumb: null, gone: false }
    if (image === null) return { name: "Ảnh không còn trong Thư viện ảnh", note: "Bỏ ảnh này.", thumb: null, gone: true }
    return { name: image.filename, note: `${image.width} × ${image.height}`, thumb: image.thumbUrl, gone: false }
  }

  return (
    <fieldset className="space-y-3" data-field="photos">
      <legend className="font-bold">Bộ ảnh</legend>
      <p className="text-sm text-ad-m">
        Kéo thả (hoặc bấm Lên / Xuống) để đổi thứ tự: trang nhật ký hiện ảnh đúng thứ tự này. Ảnh đầu tiên là ảnh đại diện
        ở “Lớp học gần đây” và khi chia sẻ link. Tối đa {max} ảnh.
      </p>

      {value.length ? (
        <ol aria-label="Ảnh trong bộ ảnh" className={cn("overflow-hidden rounded-[18px] border", error ? "border-ad-red" : "border-ad-ln")}>
          {value.map((photo, index) => {
            const info = describe(photo)
            const n = index + 1
            const altError = itemError(index)
            const altId = `photo-alt-${index}`
            const step = (to: number) => (event: MouseEvent<HTMLButtonElement>) => moveFrom(event.currentTarget, index, to)
            return (
              <li
                key={photoKey(photo)}
                aria-label={`Ảnh ${n}: ${info.name}`}
                data-photo-index={index}
                draggable
                onDragStart={(event) => {
                  if (touchTarget.current !== null) return event.preventDefault()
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
                  endDrag()
                  if (Number.isInteger(from)) move(from, index)
                }}
                onDragEnd={endDrag}
                className={cn(
                  "flex flex-wrap items-center gap-x-3 gap-y-2.5 border-b border-ad-ln p-3 transition-colors duration-150 last:border-0",
                  over === index && dragging !== index && "bg-ad-soft",
                  dragging === index && "opacity-50",
                )}
              >
                <button
                  type="button"
                  data-handle
                  aria-label={`Đổi thứ tự ảnh ${n}: kéo, hoặc bấm phím mũi tên lên, xuống`}
                  onKeyDown={(event) => {
                    const delta = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0
                    if (!delta) return
                    event.preventDefault()
                    moveFrom(event.currentTarget, index, index + delta)
                  }}
                  {...touchHandle(index)}
                  className="-mx-1.5 flex size-11 shrink-0 cursor-grab touch-none items-center justify-center rounded-full text-ad-m hover:bg-ad-softh"
                >
                  <GripVertical aria-hidden className="size-5" />
                </button>
                <span className="relative flex h-16 w-22 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ad-s2">
                  {info.thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element -- ảnh thu nhỏ đã nén sẵn / ảnh tĩnh có sẵn
                    <img src={info.thumb} alt="" className="size-full object-cover" draggable={false} />
                  ) : (
                    <ImageIcon aria-hidden className="size-5 text-ad-m" />
                  )}
                  <span aria-hidden className="absolute bottom-1 left-1 min-w-6 rounded-full bg-ad-s px-1.5 text-center text-sm font-bold tabular-nums">
                    {n}
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block truncate font-medium", info.gone && "text-ad-red")} title={info.name}>
                    {info.name}
                  </span>
                  <span className="block text-sm text-ad-m">{[index === 0 ? "Ảnh đại diện" : "", info.note].filter(Boolean).join(" · ")}</span>
                </span>
                <span className="flex shrink-0 max-sm:w-full max-sm:justify-end">
                  <Button type="button" variant="ghost" size="icon" aria-label={`Đưa ảnh ${n} lên`} disabled={index === 0} onClick={step(index - 1)}>
                    <ArrowUp aria-hidden />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" aria-label={`Đưa ảnh ${n} xuống`} disabled={index === value.length - 1} onClick={step(index + 1)}>
                    <ArrowDown aria-hidden />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Bỏ ảnh ${n}`}
                    className="text-ad-m hover:bg-ad-red/8 hover:text-ad-red"
                    onClick={() => {
                      setNotice(null)
                      onChange(value.filter((_, i) => i !== index))
                    }}
                  >
                    <X aria-hidden />
                  </Button>
                </span>
                <span className="block w-full space-y-1.5">
                  <label htmlFor={altId} className="block text-sm font-medium">
                    Mô tả ảnh {n} (alt)
                    {"path" in photo ? <span className="font-normal text-ad-m"> — để trống thì site dùng “&lt;tiêu đề&gt; — ảnh N”</span> : null}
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
                  />
                  {altError ? (
                    <span id={`${altId}-error`} className="block text-sm font-medium text-ad-red">
                      {altError}
                    </span>
                  ) : null}
                </span>
              </li>
            )
          })}
        </ol>
      ) : (
        <p className={cn("rounded-[18px] border bg-ad-s2 px-6 py-10 text-center text-ad-m", error ? "border-ad-red" : "border-transparent")}>
          Chưa có ảnh nào. Nhật ký cần ít nhất một ảnh mới Xuất bản được.
        </p>
      )}
      {error ? <p className="text-sm font-medium text-ad-red">{error}</p> : null}
      {notice ? (
        <p role="status" className="text-sm text-ad-m">
          {notice}
        </p>
      ) : null}

      <Button type="button" variant="soft" disabled={value.length >= max} onClick={() => setOpen(true)}>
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
