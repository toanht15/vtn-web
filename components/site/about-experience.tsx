"use client"

import { type CSSProperties, useRef } from "react"
import Link from "next/link"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import {
  ArrowUpRight,
  BadgeCheck,
  BookOpenCheck,
  CalendarClock,
  GraduationCap,
  Sparkles,
  Users,
} from "lucide-react"

import { ConsultButton } from "@/components/site/consult-button"
import { FacebookIcon, GlobeIcon, LogoMark } from "@/components/site/icons"

gsap.registerPlugin(ScrollTrigger, useGSAP)

const navItems = [
  { href: "#khat-vong", label: "Khát vọng" },
  { href: "#dong-hanh", label: "Đồng hành" },
  { href: "#tien-ich", label: "Tiện ích" },
  { href: "#lien-he", label: "Liên hệ" },
]

const assistantLabels = [
  "Hồ sơ rõ ràng",
  "Tư vấn tận tâm",
  "Lớp học linh hoạt",
  "Chứng chỉ chuẩn",
]

const communityPeople = [
  { name: "Học viên", color: "#5246f2", x: "4%", y: "31%" },
  { name: "Giảng viên", color: "#2563eb", x: "15%", y: "58%" },
  { name: "Cộng tác viên", color: "#3b82f6", x: "30%", y: "26%" },
  { name: "Doanh nghiệp", color: "#60a5fa", x: "46%", y: "61%" },
  { name: "Nhà trường", color: "#1e3a8a", x: "62%", y: "33%" },
  { name: "Tư vấn viên", color: "#c6e217", x: "78%", y: "59%" },
  { name: "Đối tác", color: "#333333", x: "90%", y: "28%" },
]

const bentoCards = [
  {
    title: "Chọn đúng khóa học",
    copy: "Tư vấn theo mục tiêu nghề nghiệp, lịch học và hồ sơ hiện có của từng học viên.",
    icon: GraduationCap,
    className: "md:col-span-2 md:row-span-2",
    image: "/images/generated/course-classroom.jpg",
  },
  {
    title: "Học online hoặc offline",
    copy: "Linh hoạt theo lịch khai giảng và khả năng tham gia thực tế.",
    icon: CalendarClock,
    className: "md:col-span-1 md:row-span-1",
    image: "/images/generated/course-online-language.jpg",
  },
  {
    title: "Hồ sơ gọn hơn",
    copy: "Thông tin rõ, bước tiếp theo rõ, người phụ trách rõ.",
    icon: BookOpenCheck,
    className: "md:col-span-1 md:row-span-1",
    image: "https://picsum.photos/seed/vtn-momo-document/1200/900",
  },
  {
    title: "Kết nối đúng người dạy",
    copy: "Đưa nhu cầu học tập đến gần hơn với đơn vị đào tạo và chuyên gia phù hợp.",
    icon: Users,
    className: "md:col-span-2 md:row-span-1",
    image: "/images/generated/course-teachers.jpg",
  },
]

const storyCards = [
  {
    title: "Tư vấn như một trợ thủ học tập",
    copy: "Không chỉ gửi danh sách khóa học, VTN giúp người học hiểu điều kiện, lịch khai giảng và giấy tờ cần chuẩn bị.",
    image: "/images/generated/course-admin-office.jpg",
  },
  {
    title: "Hợp tác tuyển sinh có trách nhiệm",
    copy: "Đối tác, cộng tác viên và đơn vị đào tạo cùng làm việc trên một luồng thông tin thống nhất.",
    image: "https://picsum.photos/seed/vtn-momo-partner/1400/1000",
  },
  {
    title: "Giảm khoảng cách đến chứng chỉ",
    copy: "Người học không phải tự xoay xở từng bước; mỗi lựa chọn đều có người đồng hành đến cuối khóa.",
    image: "/images/generated/about-learner.jpg",
  },
]

const marqueeItems = [
  "Chứng chỉ",
  "Bồi dưỡng",
  "Hồ sơ",
  "Đối tác",
  "Online",
  "Offline",
  "Tư vấn",
  "Tuyển sinh",
]

export function AboutExperience() {
  const rootRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

      gsap.from(".about-momo-hero-visual", {
        y: -42,
        scale: 0.94,
        opacity: 0,
        duration: 1.15,
        ease: "power3.out",
      })

      gsap.from(".about-momo-title-word", {
        yPercent: 110,
        opacity: 0,
        duration: 0.92,
        stagger: 0.08,
        ease: "power4.out",
        delay: 0.1,
      })

      gsap.from(".about-momo-chip", {
        y: 18,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: "back.out(1.6)",
        delay: 0.35,
      })

      gsap.utils.toArray<HTMLElement>(".about-momo-motion-image").forEach((image) => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: image,
              start: "top 88%",
              end: "bottom 12%",
              scrub: true,
            },
          })
          .fromTo(
            image,
            { scale: 0.8, opacity: 0.42, filter: "brightness(0.82) contrast(1.05)" },
            { scale: 1, opacity: 1, filter: "brightness(1) contrast(1.1)", duration: 0.6 },
          )
          .to(image, { opacity: 0.24, filter: "brightness(0.72) contrast(1.2)", duration: 0.4 })
      })

      const mm = gsap.matchMedia()

      mm.add("(min-width: 920px)", () => {
        ScrollTrigger.create({
          trigger: ".about-momo-desire",
          start: "top top",
          end: "bottom bottom",
          pin: ".about-momo-pin",
          pinSpacing: false,
        })

        gsap.from(".about-momo-story-card", {
          y: 110,
          opacity: 0,
          stagger: 0.18,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".about-momo-story-stack",
            start: "top 76%",
            end: "bottom 56%",
            scrub: 0.75,
          },
        })
      })

      return () => mm.revert()
    },
    { scope: rootRef },
  )

  return (
    <main ref={rootRef} className="about-momo-page overflow-x-hidden w-full max-w-full">
      <nav className="about-momo-nav" aria-label="Điều hướng trang giới thiệu">
        <Link className="about-momo-brand" href="/">
          <LogoMark compact />
          <span>Việt Tinh Nguyên</span>
        </Link>
        <div className="about-momo-nav-links" aria-label="Liên kết nhanh">
          {navItems.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </div>
        <ConsultButton className="about-momo-nav-cta">Nhận tư vấn</ConsultButton>
      </nav>

      <section className="about-momo-hero" id="top">
        <div className="about-momo-sky" />
        <div className="about-momo-phone-corner" aria-hidden="true">
          <div className="about-momo-phone-screen">
            <LogoMark compact />
          </div>
        </div>

        <div className="about-momo-hero-grid">
          <div className="about-momo-hero-copy">
              <h1 className="about-momo-hero-title max-w-6xl">
                <span className="about-momo-title-mask">
                  <span className="about-momo-title-word block">Việt Tinh Nguyên</span>
                </span>
                <span className="about-momo-title-mask">
                  <span className="about-momo-title-word block">
                    trợ thủ
                    <span
                      className="about-momo-inline-image"
                      style={{ backgroundImage: "url('/images/generated/course-teachers.jpg')" }}
                    />
                    {" "}
                    học tập
                  </span>
                </span>
                <span className="about-momo-title-mask">
                  <span className="about-momo-title-word block">
                    cho công việc của bạn
                </span>
              </span>
            </h1>
            <p className="about-momo-hero-sub">
              Từ tư vấn khóa học, chuẩn bị hồ sơ đến kết nối đối tác đào tạo,
              VTN giúp hành trình phát triển nghề nghiệp nhẹ hơn từng bước.
            </p>
            <div className="about-momo-hero-actions">
              <ConsultButton className="about-momo-primary-btn">
                Nhận tư vấn ngay
              </ConsultButton>
              <Link className="about-momo-secondary-btn" href="/khoa-hoc">
                Xem khóa học
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="about-momo-hero-visual" aria-hidden="true">
            <div className="about-momo-card-cloud about-momo-card-cloud-a" />
            <div className="about-momo-card-cloud about-momo-card-cloud-b" />
            <div className="about-momo-assistant-orb">
              <Sparkles className="h-10 w-10" strokeWidth={1.6} />
            </div>
            <div className="about-momo-learner-card">
              <img src="/images/generated/about-learner.jpg" alt="" />
            </div>
            <div className="about-momo-swing-line about-momo-swing-line-left" />
            <div className="about-momo-swing-line about-momo-swing-line-right" />
            {assistantLabels.map((label, index) => (
              <span key={label} className={`about-momo-chip about-momo-chip-${index + 1}`}>
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="about-momo-intro" id="khat-vong">
        <div className="about-momo-intro-copy">
          <h2>
            Khát vọng <span>bình dân hóa</span>
            <br />
            hành trình học tập
          </h2>
          <p>
            Việt Tinh Nguyên muốn người học trên toàn quốc dễ tiếp cận hơn với
            chứng chỉ, chương trình bồi dưỡng và các đơn vị đào tạo uy tín.
          </p>
        </div>
        <div className="about-momo-community" aria-hidden="true">
          {communityPeople.map((person) => (
            <div
              key={person.name}
              className="about-momo-person"
              style={{ "--person-color": person.color, left: person.x, top: person.y } as CSSProperties}
            >
              <span />
              <strong>{person.name}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="about-momo-support" id="dong-hanh">
        <div className="about-momo-support-card group">
          <div>
            <h2>Bạn đồng hành xuất sắc nhất</h2>
            <p>
              Nếu mỗi người học là nhân vật chính của hành trình nghề nghiệp,
              VTN muốn trở thành cánh tay đắc lực để bạn hoàn thành mục tiêu
              học tập, chứng chỉ và phát triển công việc.
            </p>
          </div>
          <div className="about-momo-support-portrait">
            <img
              src="/images/generated/course-admin-office.jpg"
              alt=""
              className="about-momo-motion-image"
            />
          </div>
        </div>
      </section>

      <section className="about-momo-features" id="tien-ich">
        <div className="about-momo-feature-heading">
          <h2>
            Với mọi nhu cầu học tập,
            <br />
            nay bạn đã có thể...
          </h2>
          <p>
            VTN gom những bước rời rạc thành một hành trình dễ theo dõi hơn:
            chọn khóa, chuẩn bị hồ sơ, đăng ký và đồng hành đến cuối khóa.
          </p>
        </div>

        <div className="about-momo-bento grid grid-flow-dense auto-rows-[210px] grid-cols-1 gap-4 md:auto-rows-[220px] md:grid-cols-4">
          {bentoCards.map((card) => {
            const Icon = card.icon

            return (
              <article
                key={card.title}
                className={`about-momo-bento-card group ${card.className}`}
              >
                <img src={card.image} alt="" className="about-momo-motion-image" />
                <div className="about-momo-bento-shade" />
                <div className="about-momo-bento-content">
                  <span>
                    <Icon className="h-5 w-5" strokeWidth={2.2} />
                  </span>
                  <div>
                    <h3>{card.title}</h3>
                    <p>{card.copy}</p>
                    <a href="#lien-he">
                      Khám phá
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="about-momo-marquee" aria-hidden="true">
        <div className="about-momo-marquee-track">
          {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, index) => (
            <span key={`${item}-${index}`}>{item}</span>
          ))}
        </div>
      </section>

      <section className="about-momo-desire">
        <div className="about-momo-desire-grid">
          <div className="about-momo-pin">
            <h2>
              Biến chuyện nhiều bước thành hành trình nhẹ nhàng
            </h2>
            <p>
              Những phần khó nhất của đăng ký học được đưa về các quyết định
              rõ ràng, có người hướng dẫn và có điểm đến cụ thể.
            </p>
          </div>

          <div className="about-momo-story-stack">
            {storyCards.map((card) => (
              <article key={card.title} className="about-momo-story-card group">
                <div className="about-momo-story-media">
                  <img src={card.image} alt="" className="about-momo-motion-image" />
                </div>
                <div className="about-momo-story-copy">
                  <h3>{card.title}</h3>
                  <p>{card.copy}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-momo-action" id="lien-he">
        <div className="about-momo-action-card">
          <div>
            <BadgeCheck className="h-12 w-12 text-vtn-secondary" strokeWidth={1.8} />
            <h2>
              Để việc học không còn là rào cản của bạn nữa.
            </h2>
          </div>
          <div>
            <p>
              Bắt đầu bằng một cuộc tư vấn ngắn. VTN sẽ giúp bạn chọn khóa phù
              hợp, nắm lịch khai giảng và chuẩn bị hồ sơ đúng ngay từ đầu.
            </p>
            <div className="about-momo-action-buttons">
              <ConsultButton className="about-momo-red-btn">
                Nhận tư vấn ngay
              </ConsultButton>
              <Link className="about-momo-light-btn" href="/lien-he">
                Liên hệ VTN
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="about-momo-footer">
        <div>
          <Link className="about-momo-brand" href="/">
            <LogoMark compact />
            <span>Việt Tinh Nguyên</span>
          </Link>
          <p>
            Công ty TNHH Giáo dục Việt Tinh Nguyên. Đồng hành cùng học viên,
            đối tác tuyển sinh và đơn vị đào tạo trên toàn quốc.
          </p>
        </div>
        <div className="about-momo-footer-links">
          <a href="https://www.facebook.com/vietinhnguyen" target="_blank" rel="noopener noreferrer">
            <FacebookIcon className="h-4 w-4" />
            Facebook
          </a>
          <a href="https://www.viettinhnguyen.vn" target="_blank" rel="noopener noreferrer">
            <GlobeIcon className="h-4 w-4" strokeWidth={2} />
            Website
          </a>
          <a href="tel:0382602840">0382.602.840</a>
        </div>
      </footer>
    </main>
  )
}
