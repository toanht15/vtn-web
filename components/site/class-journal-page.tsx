"use client"

import { Fragment, useCallback, useEffect, useState } from "react"

import { ConsultSuggestionCard, JournalCard } from "@/components/site/class-journal-feed"
import { ClassProfile, ClassSidebar } from "@/components/site/class-aside"
import { ClassConsultProvider } from "@/components/site/class-consult"
import { PhotoLibrary, ReviewList } from "@/components/site/class-library"
import { Container } from "@/components/site/container"
import { PageBanner } from "@/components/site/page-banner"
import { SitePageShell } from "@/components/site/site-page-shell"
import { courseTitle, courseTitleOf, journalCourseFilters, journalFeed } from "@/lib/class-journal"
import type { ClassJournalEntry, ClassProfileStat, CourseTitles, HeadbannerSlide, StudentReview } from "@/lib/types"
import { cn } from "@/lib/utils"

// /lop-hoc-thuc-te — CLASS-01, CLASS-02 (Bảng tin · Thư viện ảnh · Cảm nhận học viên).

type Tab = "feed" | "photos" | "reviews"

const TABS: { id: Tab; label: string; extra?: string }[] = [
  { id: "feed", label: "Bảng tin" },
  { id: "photos", label: "Thư viện ảnh" },
  { id: "reviews", label: "Cảm nhận", extra: " học viên" },
]

type ClassJournalPageProps = {
  headbannerSlides: HeadbannerSlide[]
  /** <h1> ẩn của trang (đúng headline in trong ảnh Headbanner); sửa ở Trang quản trị → Banner. */
  headbannerTitle: string
  entries: ClassJournalEntry[]
  courseTitles: CourseTitles
  /** Cảm nhận đã được phép đăng (publishedReviews) — server đã lọc. */
  reviews: StudentReview[]
  profileStats: ClassProfileStat[]
}

export function ClassJournalPage({ headbannerSlides, headbannerTitle, entries, courseTitles, reviews, profileStats }: ClassJournalPageProps) {
  const [tab, setTab] = useState<Tab>("feed")
  const [courseSlug, setCourseSlug] = useState<string | undefined>(undefined)

  // Trạng thái tab/bộ lọc đọc từ URL (?tab=…&khoa=…) để chia sẻ được.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const fromUrl = params.get("tab") as Tab | null
    const khoa = params.get("khoa") ?? undefined
    requestAnimationFrame(() => {
      if (fromUrl && TABS.some((item) => item.id === fromUrl)) setTab(fromUrl)
      if (khoa) setCourseSlug(khoa)
    })
  }, [])

  function update(next: { tab?: Tab; khoa?: string }) {
    const nextTab = next.tab ?? tab
    const nextCourse = "khoa" in next ? next.khoa : courseSlug
    setTab(nextTab)
    setCourseSlug(nextCourse)
    const params = new URLSearchParams()
    if (nextTab !== "feed") params.set("tab", nextTab)
    if (nextCourse) params.set("khoa", nextCourse)
    window.history.replaceState(null, "", `/lop-hoc-thuc-te${params.size ? `?${params}` : ""}`)
  }

  const [albumCourse, setAlbumCourse] = useState<string | undefined>(undefined)
  const onAlbumCourse = useCallback((slug: string | undefined) => setAlbumCourse(slug), [])
  // Khoá tự điền vào form tư vấn: đang lọc 1 khoá hoặc đang xem album theo khoá.
  const contextSlug = tab === "photos" ? albumCourse : courseSlug
  const contextCourse = contextSlug ? courseTitle(contextSlug, courseTitles) : undefined

  const activeTab = TABS.find((item) => item.id === tab) ?? TABS[0]
  const feed = journalFeed(entries, courseSlug)
  const filters = journalCourseFilters(entries)

  return (
    <ClassConsultProvider defaultCourse={contextCourse}>
      <SitePageShell>
        <PageBanner slides={headbannerSlides} title={headbannerTitle} />

        <Container className="class-intro">
          <p className="font-bold">Nhật ký các lớp học của Việt Tinh Nguyên:</p>
          <p>Hình ảnh buổi học, lễ khai giảng - bế giảng, trao chứng chỉ và cảm nhận thật của học viên</p>
        </Container>

        <section className="class-section">
          <Container className="class-layout">
            <ClassProfile entries={entries} courseTitles={courseTitles} stats={profileStats} onOpenAlbum={() => update({ tab: "photos" })} />
            <div className="min-w-0">
              <div className="class-tabs" role="tablist" aria-label="Lớp học thực tế">
                {TABS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={tab === item.id}
                    className={cn("class-tab", tab === item.id && "is-active")}
                    onClick={() => update({ tab: item.id })}
                  >
                    {item.label}
                    {item.extra ? <span className="max-[600px]:hidden">{item.extra}</span> : null}
                  </button>
                ))}
              </div>

              {/* Thẻ nhật ký, album dùng <h3>: cần <h2> cho tab đang mở để thứ bậc không nhảy h1 → h3 (#225). */}
              <h2 className="sr-only">{activeTab.label + (activeTab.extra ?? "")}</h2>

              {tab === "feed" ? (
                <div className="class-feed">
                  <div className="class-filters no-scrollbar" role="group" aria-label="Lọc theo khoá">
                    <button
                      type="button"
                      aria-pressed={!courseSlug}
                      className="class-filter"
                      onClick={() => update({ khoa: undefined })}
                    >
                      Tất cả
                    </button>
                    {filters.map((filter) => (
                      <button
                        key={filter.courseSlug}
                        type="button"
                        aria-pressed={courseSlug === filter.courseSlug}
                        className="class-filter"
                        onClick={() => update({ khoa: filter.courseSlug })}
                      >
                        {courseTitleOf(filter.courseSlug, courseTitles)} ({filter.count})
                      </button>
                    ))}
                  </div>
                  <div className="class-feed-list">
                    {feed.map((entry, index) => (
                      <Fragment key={entry.slug}>
                        <JournalCard entry={entry} courseTitles={courseTitles} first={index === 0} />
                        {index === 2 ? <ConsultSuggestionCard /> : null}
                      </Fragment>
                    ))}
                    {feed.length === 0 ? (
                      <p className="text-center text-[18px]">Chưa có nhật ký cho khoá này.</p>
                    ) : null}
                  </div>
                </div>
              ) : tab === "photos" ? (
                <PhotoLibrary entries={entries} courseTitles={courseTitles} onAlbumCourse={onAlbumCourse} />
              ) : (
                <ReviewList reviews={reviews} courseTitles={courseTitles} />
              )}
            </div>
            <ClassSidebar entries={entries} courseTitles={courseTitles} stats={profileStats} onFilterCourse={(slug) => update({ tab: "feed", khoa: slug })} onOpenLibrary={() => update({ tab: "photos" })} />
          </Container>
        </section>
      </SitePageShell>
    </ClassConsultProvider>
  )
}
