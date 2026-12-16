"use client"

import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"

import { useDialogFocus } from "@/components/site/use-dialog-focus"
import { cohortLabel } from "@/lib/course-catalog"
import { courseTitleOf, photoAlbums, type PhotoAlbum } from "@/lib/class-journal"
import { wrapIndex } from "@/lib/carousel"
import type { ClassJournalEntry, CourseTitles, StudentReview } from "@/lib/types"
import { cn } from "@/lib/utils"

// CLASS-02 · Thư viện ảnh (album theo khoá / tháng → lưới ảnh → xem ảnh lớn) và Cảm nhận học viên.

function albumTitle(album: PhotoAlbum, by: "course" | "month", courseTitles: CourseTitles) {
  if (by === "course") return courseTitleOf(album.key, courseTitles)
  const [year, month] = album.key.split("-")
  return `Tháng ${Number(month)}/${year}`
}

function Lightbox({ photos, start, onClose }: { photos: string[]; start: number; onClose: () => void }) {
  const [index, setIndex] = useState(start)
  const dialogRef = useDialogFocus<HTMLDivElement>(true, onClose)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") setIndex((value) => wrapIndex(value - 1, photos.length))
      if (event.key === "ArrowRight") setIndex((value) => wrapIndex(value + 1, photos.length))
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [photos.length])

  return (
    <div ref={dialogRef} className="lightbox" role="dialog" aria-modal="true" aria-label="Xem ảnh lớn" tabIndex={-1}>
      <button type="button" className="lightbox-backdrop" onClick={onClose} aria-label="Đóng" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photos[index]} alt={`Ảnh ${index + 1} / ${photos.length}`} />
      <p className="lightbox-count">
        {index + 1} / {photos.length}
      </p>
      <button type="button" className="lightbox-btn lightbox-prev" onClick={() => setIndex((value) => wrapIndex(value - 1, photos.length))} aria-label="Ảnh trước">
        <ChevronLeft className="h-6 w-6" aria-hidden="true" />
      </button>
      <button type="button" className="lightbox-btn lightbox-next" onClick={() => setIndex((value) => wrapIndex(value + 1, photos.length))} aria-label="Ảnh sau">
        <ChevronRight className="h-6 w-6" aria-hidden="true" />
      </button>
      <button type="button" className="lightbox-btn lightbox-close" onClick={onClose} aria-label="Đóng">
        <X className="h-6 w-6" aria-hidden="true" />
      </button>
    </div>
  )
}

type PhotoLibraryProps = {
  entries: ClassJournalEntry[]
  courseTitles: CourseTitles
  onAlbumCourse?: (courseSlug: string | undefined) => void
}

export function PhotoLibrary({ entries, courseTitles, onAlbumCourse }: PhotoLibraryProps) {
  const [by, setBy] = useState<"course" | "month">("course")
  const [openAlbum, setOpenAlbum] = useState<string | null>(null)
  const [viewing, setViewing] = useState<number | null>(null)
  const albums = photoAlbums(entries, by)
  const album = albums.find((item) => item.key === openAlbum)

  // Album theo khoá đang mở → form tư vấn tự điền khoá đó.
  useEffect(() => {
    onAlbumCourse?.(album && by === "course" ? album.key : undefined)
  }, [album, by, onAlbumCourse])

  return (
    <div>
      <div className="class-filters justify-center" role="group" aria-label="Nhóm album">
        {(["course", "month"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={by === value}
            className="class-filter"
            onClick={() => {
              setBy(value)
              setOpenAlbum(null)
            }}
          >
            {value === "course" ? "Theo khoá" : "Theo tháng"}
          </button>
        ))}
      </div>

      {album ? (
        <div className="mt-8">
          <button type="button" className="inline-flex items-center gap-2 font-bold text-vtn-primary" onClick={() => setOpenAlbum(null)}>
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            Tất cả album
          </button>
          <h3 className="mt-4 text-[25px] font-bold">{albumTitle(album, by, courseTitles)}</h3>
          <ul className="photo-grid mt-6">
            {album.photos.map((src, index) => (
              <li key={src + index}>
                <button type="button" onClick={() => setViewing(index)} aria-label={`Xem ảnh ${index + 1}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
          {viewing !== null ? <Lightbox photos={album.photos} start={viewing} onClose={() => setViewing(null)} /> : null}
        </div>
      ) : (
        <ul className="album-grid mt-8">
          {albums.map((item) => (
            <li key={item.key}>
              <button type="button" className="album-card" onClick={() => setOpenAlbum(item.key)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.photos[0]} alt="" loading="lazy" />
                <span className="album-card-body">
                  <strong>{albumTitle(item, by, courseTitles)}</strong>
                  <span>{item.photos.length} ảnh</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** `reviews`: Cảm nhận đã được phép đăng (publishedReviews), server đã lọc. */
export function ReviewList({ reviews, courseTitles }: { reviews: StudentReview[]; courseTitles: CourseTitles }) {
  return (
    <ul className={cn("review-list")}>
      {reviews.map((review) => (
        <li key={review.name + review.date} className="review-card">
          <blockquote>“{review.text}”</blockquote>
          <p className="mt-4 font-bold">{review.name}</p>
          <p className="text-[15px] text-vtn-ink/75">
            {review.job} · {courseTitleOf(review.courseSlug, courseTitles)} · {cohortLabel(review.cohortCode)}
          </p>
        </li>
      ))}
    </ul>
  )
}
