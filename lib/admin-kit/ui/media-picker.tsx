"use client"

import { AlertTriangle, ImageIcon, Search } from "lucide-react"
import { useCallback, useEffect, useId, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { formatSize, type Size, sizeWarning } from "../media/ratio"

// Trường ảnh "Chọn từ Thư viện ảnh" (#162, docs/admin-ui.md §4 Ảnh): ảnh xem trước + cỡ mong muốn + nút
// chọn/đổi/bỏ ảnh, ô alt bắt buộc ngay dưới ảnh. Không upload trong form: ảnh mới tải lên ở Thư viện ảnh.
// Không biết gì về VTN: tìm ảnh, đọc ảnh đang chọn và link tới thư viện do nơi dùng truyền vào
// (components/admin/media-field.tsx là bản của VTN).

/** Giá trị lưu trong dữ liệu của mục: id ảnh + alt riêng của chỗ này. */
export type MediaRef = { mediaId: string; alt: string }

/** Ảnh hiện trong hộp chọn. */
export type PickerImage = Size & { id: string; filename: string; alt: string; thumbUrl: string }

export type MediaPickerProps = {
  label: string
  value: MediaRef | null
  onChange(value: MediaRef | null): void
  /** Tìm ảnh theo tên/alt, trang tính từ 1. */
  search(query: string, page: number): Promise<{ items: PickerImage[]; total: number; pageSize: number }>
  /** Đọc ảnh đang chọn để xem trước; null = ảnh không còn trong thư viện. */
  resolve(id: string): Promise<PickerImage | null>
  /** Link mở Thư viện ảnh (tab mới) để tải ảnh lên. */
  libraryHref: string
  /** Cỡ mong muốn, vd `{ width: 1920, height: 720 }`: hiện dưới nhãn, cảnh báo ảnh sai tỉ lệ. */
  expected?: Size
  /** Gợi ý xám (hậu quả của trường). */
  hint?: string
  /**
   * Lỗi của trường (lỗi Xuất bản theo tên trường, vd `errors.image`). Đã chọn ảnh mà alt trống → hiện dưới ô
   * alt; còn lại hiện dưới ảnh.
   */
  error?: string
  /** Tên trường (để form đánh dấu tab có lỗi). */
  name?: string
  /**
   * Ảnh đang dùng nhưng không thuộc thư viện (vd ảnh tĩnh có sẵn của site), hiện khi `value` null: xem trước +
   * `label`, nút "Đổi ảnh" / "Bỏ ảnh" (`onChange(null)`).
   */
  legacy?: { url: string; label: string }
  /** false: không có ô alt dưới ảnh — nơi dùng có ô alt riêng (vd một alt cho cả ảnh máy tính và điện thoại). */
  showAlt?: boolean
}

export function MediaPicker(props: MediaPickerProps) {
  const { label, value, onChange, resolve, expected, hint, name, showAlt = true } = props
  const legacy = value ? undefined : props.legacy
  const altError = showAlt && value && !value.alt.trim() ? props.error : undefined
  const error = altError ? undefined : props.error
  const id = useId()
  const [open, setOpen] = useState(false)
  // Ảnh đã đọc, theo id. `selected`: undefined = chưa chọn hoặc đang đọc, null = ảnh không còn.
  const [resolved, setResolved] = useState<{ id: string; image: PickerImage | null } | null>(null)
  const mediaId = value?.mediaId
  const selected = mediaId && resolved?.id === mediaId ? resolved.image : undefined

  // Đọc ảnh đang chọn khi mở form (hoặc giá trị đổi từ ngoài, vd Khôi phục).
  useEffect(() => {
    if (!mediaId || resolved?.id === mediaId) return
    let alive = true
    void resolve(mediaId).then((image) => alive && setResolved({ id: mediaId, image }))
    return () => {
      alive = false
    }
  }, [mediaId, resolve, resolved?.id])

  // Cỡ thật của ảnh ngoài thư viện, đo khi ảnh tải xong (để cảnh báo sai tỉ lệ như ảnh thư viện).
  const [legacySize, setLegacySize] = useState<{ url: string; size: Size } | null>(null)
  const legacyMeasured = legacy && legacySize?.url === legacy.url ? legacySize.size : null
  const measured = selected ?? legacyMeasured
  const warning = measured && expected ? sizeWarning(measured, expected) : null
  const altId = `${id}-alt`

  return (
    <fieldset className="space-y-2" data-field={name}>
      <legend className="text-sm font-medium text-vtn-ink">{label}</legend>
      {expected ? <p className="text-xs text-neutral-500">Cỡ cần: {formatSize(expected)}</p> : null}

      <div className={cn("flex flex-wrap items-start gap-4 rounded-lg border bg-white p-3", error ? "border-vtn-accent-ink" : "border-neutral-200")}>
        <div className="flex h-28 w-40 shrink-0 items-center justify-center overflow-hidden rounded-md bg-neutral-100">
          {selected ? (
            // eslint-disable-next-line @next/next/no-img-element -- ảnh thu nhỏ đã nén sẵn
            <img src={selected.thumbUrl} alt="" className="max-h-full max-w-full object-contain" />
          ) : legacy ? (
            // eslint-disable-next-line @next/next/no-img-element -- ảnh có sẵn của site, chỉ để xem trước
            <img
              src={legacy.url}
              alt=""
              className="max-h-full max-w-full object-contain"
              onLoad={(event) =>
                setLegacySize({
                  url: legacy.url,
                  size: { width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight },
                })
              }
            />
          ) : (
            <ImageIcon aria-hidden className="size-8 text-neutral-400" />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-1 text-sm">
          {legacy ? (
            <>
              <p className="truncate font-medium" title={legacy.label}>
                {legacy.label}
              </p>
              {legacyMeasured ? <p className="text-xs text-neutral-500">{formatSize(legacyMeasured)}</p> : null}
            </>
          ) : !value ? (
            <p className="text-neutral-600">Chưa chọn ảnh.</p>
          ) : selected === undefined ? (
            <p className="text-neutral-500">Đang tải ảnh…</p>
          ) : selected === null ? (
            <p className="font-medium text-vtn-accent-ink">Ảnh này không còn trong Thư viện ảnh. Chọn ảnh khác.</p>
          ) : (
            <>
              <p className="truncate font-medium" title={selected.filename}>
                {selected.filename}
              </p>
              <p className="text-xs text-neutral-500">{formatSize(selected)}</p>
            </>
          )}
          {warning ? (
            <p className="flex items-start gap-1 text-xs font-medium text-vtn-accent-ink">
              <AlertTriangle aria-hidden className="mt-px size-3.5 shrink-0" />
              {warning.message}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2 pt-1">
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
              {value || legacy ? "Đổi ảnh" : "Chọn từ Thư viện ảnh"}
            </Button>
            {value || legacy ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>
                Bỏ ảnh
              </Button>
            ) : null}
          </div>
        </div>
      </div>
      {error ? <p className="text-xs font-medium text-vtn-accent-ink">{error}</p> : null}

      {value && showAlt ? (
        <div className="space-y-1.5">
          <label htmlFor={altId} className="text-sm font-medium text-vtn-ink">
            Mô tả ảnh (alt) <span className="text-vtn-accent-ink">*</span>
          </label>
          <Input
            id={altId}
            value={value.alt}
            required
            maxLength={300}
            aria-invalid={altError ? true : undefined}
            aria-describedby={`${altId}-hint${altError ? ` ${altId}-error` : ""}`}
            onChange={(event) => onChange({ ...value, alt: event.target.value })}
            className="bg-white"
          />
          {altError ? (
            <p id={`${altId}-error`} className="text-xs font-medium text-vtn-accent-ink">
              {altError}
            </p>
          ) : null}
          <p id={`${altId}-hint`} className="text-xs text-neutral-500">
            {hint ?? "Khách khiếm thị và Google đọc câu này thay cho ảnh. Ảnh có chữ thì ghi đúng chữ trong ảnh."}
          </p>
        </div>
      ) : hint ? (
        <p className="text-xs text-neutral-500">{hint}</p>
      ) : null}

      <MediaPickerDialog
        {...props}
        open={open}
        onOpenChange={setOpen}
        onPick={(image) => {
          setResolved({ id: image.id, image })
          // Alt đang có của chỗ này giữ nguyên; chưa có thì lấy alt mặc định của ảnh.
          onChange({ mediaId: image.id, alt: value?.alt || image.alt })
          setOpen(false)
        }}
      />
    </fieldset>
  )
}

export type MediaPickerDialogProps = Pick<MediaPickerProps, "search" | "libraryHref" | "expected"> & {
  /** Ảnh đang chọn của trường (được đánh dấu sẵn khi mở hộp). */
  value?: MediaRef | null
  open: boolean
  onOpenChange(open: boolean): void
  onPick(image: PickerImage): void
}

/**
 * Hộp "Chọn từ Thư viện ảnh": tìm, xem thêm, chọn một ảnh. `MediaPicker` dùng cho một trường ảnh; trường nhiều ảnh
 * (bộ ảnh Nhật ký lớp học) mở trực tiếp hộp này mỗi lần thêm ảnh.
 */
export function MediaPickerDialog({ open, onOpenChange, onPick, search, libraryHref, expected, value }: MediaPickerDialogProps) {
  const [query, setQuery] = useState("")
  const [items, setItems] = useState<PickerImage[]>([])
  const [more, setMore] = useState(false)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  // Ảnh đang được đánh dấu trong hộp; chưa bấm ảnh nào thì là ảnh đang chọn của trường.
  const [clicked, setClicked] = useState<string | null>(null)
  const chosen = clicked ?? value?.mediaId ?? null
  const request = useRef(0)

  const load = useCallback(
    async (q: string, p: number) => {
      const ticket = ++request.current
      setLoading(true)
      setFailed(false)
      try {
        const result = await search(q, p)
        if (ticket !== request.current) return
        setItems((current) => (p === 1 ? result.items : [...current, ...result.items]))
        setMore(p * result.pageSize < result.total)
        setPage(p)
      } catch {
        if (ticket === request.current) setFailed(true)
      } finally {
        if (ticket === request.current) setLoading(false)
      }
    },
    [search],
  )

  useEffect(() => {
    if (!open) return
    const timer = setTimeout(() => void load(query, 1), query ? 250 : 0)
    return () => clearTimeout(timer)
  }, [open, query, load])

  const picked = items.find((item) => item.id === chosen)

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setClicked(null)
        onOpenChange(next)
      }}
    >
      <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Chọn từ Thư viện ảnh</DialogTitle>
          <DialogDescription>
            {expected ? `Cỡ cần: ${formatSize(expected)}. ` : ""}Chưa có ảnh?{" "}
            <a href={libraryHref} target="_blank" rel="noreferrer" className="text-vtn-primary underline underline-offset-2">
              Mở Thư viện ảnh
            </a>{" "}
            ở tab mới để tải lên, rồi tìm lại ở đây.
          </DialogDescription>
        </DialogHeader>
        <div role="search" className="relative">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm theo tên file hoặc alt"
            aria-label="Tìm ảnh theo tên file hoặc alt"
            className="pl-9"
          />
        </div>
        <div className="min-h-40 flex-1 overflow-y-auto">
          {failed ? (
            <p role="alert" className="p-6 text-center text-sm text-vtn-accent-ink">
              Không tải được thư viện. Thử lại sau.
            </p>
          ) : !items.length && !loading ? (
            <p className="p-6 text-center text-sm text-neutral-600">{query ? `Không có ảnh nào khớp “${query}”.` : "Thư viện chưa có ảnh nào."}</p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Ảnh trong thư viện">
              {items.map((item) => {
                const warning = expected ? sizeWarning(item, expected) : null
                const active = item.id === chosen
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setClicked(item.id)}
                      onDoubleClick={() => {
                        setClicked(null)
                        onPick(item)
                      }}
                      className={cn(
                        "block w-full overflow-hidden rounded-lg border-2 bg-white text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary",
                        active ? "border-vtn-primary" : "border-transparent hover:border-neutral-300",
                      )}
                    >
                      <span className="flex aspect-[4/3] items-center justify-center bg-neutral-100">
                        {/* eslint-disable-next-line @next/next/no-img-element -- ảnh thu nhỏ đã nén sẵn */}
                        <img src={item.thumbUrl} alt="" loading="lazy" className="max-h-full max-w-full object-contain" />
                      </span>
                      <span className="block space-y-0.5 p-2 text-xs">
                        <span className="block truncate font-medium text-vtn-ink">{item.filename}</span>
                        <span className="block text-neutral-500">{formatSize(item)}</span>
                        {warning ? (
                          <span className="flex items-center gap-1 font-medium text-vtn-accent-ink">
                            <AlertTriangle aria-hidden className="size-3" />
                            {warning.kind === "ratio" ? "Sai tỉ lệ" : "Nhỏ hơn cỡ cần"}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          {more ? (
            <div className="mt-3 text-center">
              <Button type="button" variant="outline" size="sm" disabled={loading} onClick={() => void load(query, page + 1)}>
                Xem thêm
              </Button>
            </div>
          ) : null}
          {loading ? <p className="p-3 text-center text-xs text-neutral-500">Đang tải…</p> : null}
        </div>
        {picked && expected && sizeWarning(picked, expected) ? (
          <p className="flex items-start gap-1 text-xs font-medium text-vtn-accent-ink">
            <AlertTriangle aria-hidden className="mt-px size-3.5 shrink-0" />
            {sizeWarning(picked, expected)?.message}
          </p>
        ) : null}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setClicked(null)
              onOpenChange(false)
            }}
          >
            Huỷ
          </Button>
          <Button
            type="button"
            disabled={!picked}
            onClick={() => {
              if (!picked) return
              setClicked(null)
              onPick(picked)
            }}
          >
            Chọn ảnh
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
