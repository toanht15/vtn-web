"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronLeft } from "lucide-react"

import { ConsultButton } from "@/components/site/consult-button"
import { useSiteSettings } from "@/components/site/site-settings"
import { canGoBackOnSite } from "@/lib/site-history"
import { cn } from "@/lib/utils"

// /gioi-thieu — ABOUT-00 → ABOUT-06 theo bản dựng v0.3. Không dùng SitePageShell
// (không menu, không chân trang chung) — xem AGENTS.md → Page shell pattern.

const FIELDS: { label: string; href: string }[] = [
  { label: "Văn thư lưu trữ", href: "/khoa-hoc?cat=van-thu-luu-tru" },
  { label: "Thông tin - Thư viện", href: "/khoa-hoc" },
  { label: "Nghiệp vụ sư phạm", href: "/khoa-hoc?cat=nghiep-vu-su-pham" },
  { label: "Kế toán", href: "/khoa-hoc?cat=ke-toan" },
  { label: "Y tế", href: "/khoa-hoc" },
  { label: "Thiết kế", href: "/khoa-hoc" },
  { label: "Văn bằng 2", href: "/khoa-hoc" },
  { label: "Tiếng anh A1 - B2", href: "/khoa-hoc?cat=tieng-anh-chung-chi" },
  { label: "Tin học văn phòng", href: "/khoa-hoc?cat=tin-hoc" },
  { label: "CDNN", href: "/khoa-hoc?cat=cdnn-giao-vien" },
  { label: "Thẩm mỹ", href: "/khoa-hoc" },
  { label: "Nấu ăn", href: "/khoa-hoc" },
  { label: "Điều dưỡng", href: "/khoa-hoc" },
  { label: "Chăm sóc người cao tuổi", href: "/khoa-hoc" },
  { label: "Quản lý nhà nước", href: "/khoa-hoc" },
  { label: "Ứng dụng AI", href: "/khoa-hoc" },
]

const STORY = [
  { src: "/about/minhhoa1-about03-story.webp", alt: "Học viên đặt viên gạch đầu tiên — bắt đầu hành trình học tập" },
  { src: "/about/minhhoa2-about03-story.webp", alt: "Hai học viên cùng ghép nối — kết nối và hợp tác" },
  { src: "/about/minhhoa3-about03-story.webp", alt: "Nhóm học viên cùng trao đổi, học tập" },
  { src: "/about/minhhoa4-about03-story.webp", alt: "Cộng đồng cùng nhau phát triển kỹ năng" },
  { src: "/about/minhhoa5-about03-story.webp", alt: "Cộng đồng học tập cùng tiến lên đỉnh mục tiêu" },
]

const STORY_AUTOPLAY_MS = 5000

/** ABOUT-03 · website: ghim màn hình, cuộn chuột trượt hết 5 khung; điện thoại: slider ngang. */
function StorySection() {
  const sectionRef = useRef<HTMLElement>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [slide, setSlide] = useState(0)

  // Website: tiến độ cuộn trong khu vực ghim → vị trí track.
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const onScroll = () => {
      const rect = section.getBoundingClientRect()
      const total = section.offsetHeight - window.innerHeight
      setProgress(total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  // Điện thoại: tự chuyển 5s.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setInterval(() => {
      const rail = railRef.current
      if (!rail || rail.offsetParent === null || getComputedStyle(rail).overflowX !== "auto") return
      const next = (Math.round(rail.scrollLeft / rail.clientWidth) + 1) % STORY.length
      rail.scrollTo({ left: next * rail.clientWidth, behavior: "smooth" })
    }, STORY_AUTOPLAY_MS)
    return () => window.clearInterval(timer)
  }, [])

  const active = Math.min(STORY.length - 1, Math.floor(progress * STORY.length))
  const current = Math.max(active, slide)

  return (
    <section ref={sectionRef} className="about-story" style={{ ["--story-progress" as string]: progress }}>
      <div className="about-story-sticky">
        <div className="about-story-text">
          <h2>
            Khát vọng xây dựng
            <br />
            cộng đồng học tập
          </h2>
          <p>Một không gian cùng trao đổi và học tập phát triển kỹ năng</p>
          <div className="about-story-progress" role="tablist" aria-label="Chọn khung">
            {STORY.map((frame, index) => (
              <button
                key={frame.src}
                type="button"
                role="tab"
                aria-selected={index === current}
                aria-label={`Khung ${index + 1}`}
                data-active={index === current ? "true" : undefined}
                onClick={() => {
                  const rail = railRef.current
                  if (rail && getComputedStyle(rail).overflowX === "auto") rail.scrollTo({ left: index * rail.clientWidth, behavior: "smooth" })
                  else {
                    const section = sectionRef.current
                    if (section) window.scrollTo({ top: section.offsetTop + ((section.offsetHeight - window.innerHeight) * index) / (STORY.length - 1), behavior: "smooth" })
                  }
                }}
              />
            ))}
          </div>
        </div>
        <div
          ref={railRef}
          className="about-story-window no-scrollbar"
          onScroll={(event) => setSlide(Math.round(event.currentTarget.scrollLeft / Math.max(1, event.currentTarget.clientWidth)))}
        >
          <div className="about-story-track">
            {STORY.map((frame) => (
              <div key={frame.src} className="about-story-frame">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={frame.src} alt={frame.alt} loading="lazy" decoding="async" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function AboutPage() {
  const router = useRouter()
  const { socialLinks, companyInfo } = useSiteSettings()

  return (
    <main id="main-content" className="about-page">
      {/* ABOUT-00 · Logo */}
      <div className="about-logo">
        <Link href="/" aria-label="Việt Tinh Nguyên — về trang chủ">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/navigation/logo-nav.svg" alt="Việt Tinh Nguyên" />
        </Link>
      </div>

      {/* ABOUT-01 · Mở đầu */}
      <section className="about-hero vtn-container">
        <button
          type="button"
          className="about-back"
          onClick={() => (canGoBackOnSite() ? router.back() : router.push("/"))}
        >
          <span aria-hidden="true">
            <ChevronLeft className="h-5 w-5" />
          </span>
          Trang trước
        </button>
        <div className="about-hero-grid">
          <div>
            <h1>
              <em>
                Việt Tinh Nguyên
                <br />
                là bạn đồng hành
              </em>
              <br />
              phát triển công việc
              <br />
              của bạn
            </h1>
            <div className="about-hero-line" aria-hidden="true" />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="about-hero-art"
            src="/about/minhhoa-about01-intro.webp"
            alt="Minh hoạ: người ngồi tên lửa bay lên cầu thang — tượng trưng cho phát triển sự nghiệp"
            width={1185}
            height={788}
          />
        </div>
      </section>

      {/* ABOUT-02 · Lĩnh vực đào tạo */}
      <section className="about-fields vtn-container">
        <p>
          <b>Nhiều khoá học đến từ các đối tác uy tín</b> phục vụ theo nhu cầu thực tế
        </p>
        <ul aria-label="Các lĩnh vực khoá học của Việt Tinh Nguyên">
          {FIELDS.map((field) => (
            <li key={field.label}>
              <Link href={field.href} className="about-chip">
                {field.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/khoa-hoc" className="about-chip about-chip-more">
              còn nữa ...
            </Link>
          </li>
        </ul>
      </section>

      <StorySection />

      {/* ABOUT-04 · Hợp tác tuyển sinh — nội dung tạm theo thiết kế, chờ VTN cung cấp */}
      <section className="about-partner vtn-container">
        <div>
          <h2>Hợp tác tuyển sinh</h2>
          <p>
            Việt Tinh Nguyên mở rộng hợp tác tuyển sinh cùng cộng tác viên, trung tâm và đơn vị đào tạo trên toàn quốc.
            Đối tác được hỗ trợ tài liệu, lịch khai giảng và chính sách rõ ràng để cùng đưa các khoá bồi dưỡng chất
            lượng đến gần hơn với người học. Liên hệ {companyInfo.partnerPhone} hoặc {companyInfo.partnerEmail}.
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/home/doitac-home08-icon.svg" alt="" aria-hidden="true" loading="lazy" />
      </section>

      {/* ABOUT-05 · Thông điệp */}
      <section className="about-quote vtn-container">
        <div>
          <p>Vì Việt Tinh Nguyên hiểu rằng có những chuyên gia, những tổ chức có một khoảng cách đến gần hơn với học viên.</p>
          <p>Việt Tinh Nguyên muốn người học và người dạy không còn rào cản nữa.</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/about/minhhoa-about05-quote.webp"
          alt="Hai người ghép hai mảnh ghép lại với nhau — người học và người dạy không còn rào cản"
          width={1024}
          height={1536}
          loading="lazy"
          decoding="async"
        />
      </section>

      {/* ABOUT-06 · Kết trang */}
      <footer className="about-foot">
        <div className="about-socials">
          {socialLinks.map((social) => (
            <a
              key={social.id}
              href={social.href}
              target={social.isPlaceholder ? undefined : "_blank"}
              rel={social.isPlaceholder ? undefined : "noopener noreferrer"}
              aria-label={social.label}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={social.icon} alt="" aria-hidden="true" loading="lazy" />
            </a>
          ))}
          <Link href="/" aria-label="Website Việt Tinh Nguyên">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/about/world-wide-web.svg" alt="" aria-hidden="true" loading="lazy" />
          </Link>
        </div>
        <ConsultButton consult={{ position: "Kết trang" }} className={cn("footer-cta")}>
          NHẬN TƯ VẤN NGAY
        </ConsultButton>
      </footer>
    </main>
  )
}
