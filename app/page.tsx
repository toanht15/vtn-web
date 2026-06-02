"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock3,
  FileText,
  GraduationCap,
  Handshake,
  MessageCircle,
  ShieldCheck,
} from "lucide-react"
import Image from "next/image"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Container } from "@/components/site/container"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useConsultModal } from "@/components/site/consult-modal"
import { useChatModal } from "@/components/site/chat-modal"
import { BlogPostModal } from "@/components/site/blog-post-modal"
import type { BlogPost } from "@/lib/types"
import { courseCategories, newsPosts, offers, partnerBadges } from "@/lib/site-data"
import { cn } from "@/lib/utils"

const universities = ["Đại học Nhân văn Hồ Chí Minh", "Đại học Nhân văn Hà Nội"]
const newsTabs = ["Mới nhất", "Sự kiện", "Ưu đãi", "Tin tức"]

const stats = [
  {
    label: "Đối tác liên kết",
    value: 15,
    icon: Handshake,
    description: "Thông tin đơn vị cấp chứng chỉ được xác nhận trước khi học viên đăng ký.",
  },
  {
    label: "Khoá học",
    value: 54,
    icon: GraduationCap,
    description: "Danh mục bồi dưỡng rõ lộ trình, lịch học và điều kiện tham gia.",
  },
  {
    label: "Khoá học đã diễn ra",
    value: 500,
    icon: Award,
    description: "Kinh nghiệm tổ chức lớp online và cuối tuần cho người đang đi làm.",
  },
]

const advisoryPromises = [
  "Tư vấn viên phản hồi trong giờ làm việc, không tự ý chốt đăng ký.",
  "Học phí, lịch học và đơn vị cấp chứng chỉ được xác nhận trước khi bạn đóng phí.",
  "Bạn có thể hỏi thêm, so sánh khóa học hoặc dừng trao đổi bất cứ lúc nào.",
]

const courseFacts = [
  { label: "Lịch học", value: "05/2026 - 07/2026, cuối tuần thứ 2, 3 - 4h" },
  { label: "Hình thức", value: "Học trực tuyến, có hỗ trợ hồ sơ và nhắc lịch trước buổi học" },
  { label: "Đối tượng", value: "Người đang công tác tại cơ quan, trường học hoặc cần bổ sung nghiệp vụ" },
  { label: "Chứng chỉ", value: "Thông tin đơn vị cấp và giá trị sử dụng được gửi để học viên kiểm tra trước" },
]

const processSteps = [
  {
    title: "Hỏi nhu cầu",
    text: "Bạn chia sẻ vị trí công việc, hồ sơ cần bổ sung và thời gian có thể học.",
    icon: MessageCircle,
  },
  {
    title: "Đối chiếu khóa phù hợp",
    text: "Tư vấn viên gửi lộ trình, lịch học, học phí và điều kiện nhận chứng chỉ.",
    icon: BookOpen,
  },
  {
    title: "Xác nhận minh bạch",
    text: "Bạn kiểm tra thông tin trước khi quyết định, không cần đăng ký ngay khi hỏi.",
    icon: ShieldCheck,
  },
  {
    title: "Theo học có hỗ trợ",
    text: "Đội ngũ học vụ nhắc lịch, hướng dẫn hồ sơ và cập nhật tiến độ chứng chỉ.",
    icon: FileText,
  },
]

function StatCounter({ value }: { value: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(value)

  useEffect(() => {
    const el = ref.current
    if (!el || !("IntersectionObserver" in window)) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let done = false
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || done) return
        done = true
        let current = 0
        const duration = value > 100 ? 1500 : 1000
        const step = value / (duration / 16)
        const timer = window.setInterval(() => {
          current = Math.min(value, current + step)
          setShown(Math.floor(current))
          if (current >= value) window.clearInterval(timer)
        }, 16)
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [value])

  return <div ref={ref}>+{shown}</div>
}

export default function HomePage() {
  const { openModal } = useConsultModal()
  const { openChat } = useChatModal()
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null)
  const [category, setCategory] = useState(0)
  const [university, setUniversity] = useState(0)
  const [newsTab, setNewsTab] = useState(0)

  const filteredNews = useMemo(() => {
    const tab = newsTabs[newsTab]
    return tab === "Mới nhất" ? newsPosts : newsPosts.filter((post) => post.tag === tab)
  }, [newsTab])

  const selectedCategory = courseCategories[category]?.label ?? courseCategories[0].label

  return (
    <SitePageShell
      headerClassName="relative overflow-hidden bg-vtn-lavender"
      headerProps={{ logoVariant: "grid" }}
      headerBackground={
        <>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#eff6ff_0%,#f8fafc_72%,#fff7ed_100%)]" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-vtn-graybar/70" />
          <div
            className="absolute left-0 top-24 h-44 w-full opacity-[0.16]"
            style={{
              backgroundImage:
                "linear-gradient(#94a3b8 1px, transparent 1px), linear-gradient(90deg, #94a3b8 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
            aria-hidden="true"
          />
        </>
      }
      headerContent={
        <Container className="relative z-10 grid gap-10 pb-16 pt-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-center lg:pb-20 lg:pt-14">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-vtn-blue/20 bg-white px-3 py-1.5 text-xs font-bold text-vtn-blue shadow-[0_8px_24px_rgba(37,99,235,.08)]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Tư vấn minh bạch, không áp lực đăng ký
            </div>
            <h1 className="mt-6 max-w-3xl text-[clamp(34px,6vw,62px)] font-black leading-[1.06] text-vtn-dark">
              Tìm khóa bồi dưỡng phù hợp, được tư vấn minh bạch.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-700 sm:text-lg">
              Việt Tinh Nguyên giúp học viên đối chiếu nhu cầu hồ sơ, lịch học và chứng
              chỉ trước khi ra quyết định. Bạn có thể hỏi trước, kiểm tra kỹ, rồi mới đăng ký.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button className="btn-red h-12 px-6 text-sm" onClick={openModal}>
                Nhận tư vấn miễn phí
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                className="h-12 rounded-full border-vtn-blue/25 bg-white px-6 text-sm font-bold text-vtn-blue hover:bg-vtn-blue/5"
                onClick={() => document.getElementById("courses")?.scrollIntoView()}
              >
                Xem khóa học
              </Button>
              <Button
                variant="ghost"
                className="h-12 rounded-full px-5 text-sm font-bold text-vtn-dark hover:bg-white/70"
                onClick={openChat}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Hỏi nhanh
              </Button>
            </div>
            <ul className="mt-7 grid gap-3 text-sm leading-6 text-slate-700 sm:grid-cols-3">
              {advisoryPromises.map((item) => (
                <li key={item} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-vtn-blue" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <Card className="surface-card overflow-hidden border-vtn-blue/10 shadow-none">
            <div className="media-frame relative h-48 rounded-none">
              <Image
                src="https://picsum.photos/seed/ethical-advisory/720/420"
                alt="Học viên trao đổi với tư vấn viên về lộ trình học trực tuyến"
                fill
                sizes="(min-width: 1024px) 420px, 100vw"
                className="media-img"
                priority
              />
            </div>
            <div className="p-6">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-vtn-blue/10 text-vtn-blue">
                  <Clock3 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-vtn-dark">Phiếu tư vấn rõ ràng</h2>
                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    Sau khi để lại nhu cầu, bạn nhận thông tin khóa học, lịch học,
                    học phí và các bước hồ sơ để tự kiểm tra trước.
                  </p>
                </div>
              </div>
              <div className="mt-5 grid gap-3 rounded-[8px] bg-vtn-soft p-4 text-sm text-slate-700">
                <p className="font-bold text-vtn-dark">Bạn luôn được quyền:</p>
                <p>Hỏi thêm thông tin, từ chối nhận tư vấn tiếp, hoặc hẹn lại khi sẵn sàng.</p>
              </div>
            </div>
          </Card>
        </Container>
      }
    >
      <section id="partners" className="section-block bg-white">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="section-title">Đối tác được trình bày rõ ràng</h2>
            <p className="section-sub">
              Thông tin đối tác và đơn vị liên kết được hiển thị tĩnh để người học dễ đọc,
              dễ kiểm tra, không phụ thuộc vào chuyển động.
            </p>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {partnerBadges.map((partner, index) => (
              <Card key={`${partner.label}-${index}`} className="surface-card flex items-center gap-4 border-vtn-blue/10 p-4 shadow-none">
                <span
                  className="grid h-14 w-14 shrink-0 place-items-center rounded-[8px] text-center text-[11px] font-black leading-tight text-white"
                  style={{ backgroundColor: partner.background }}
                  aria-hidden="true"
                >
                  {partner.label}
                </span>
                <div>
                  <h3 className="whitespace-pre-line text-sm font-black leading-snug text-vtn-dark">
                    {partner.label}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-slate-600">Đối tác liên kết đào tạo</p>
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section id="courses" className="section-block bg-vtn-lavender">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="section-title">Khám phá các khoá học</h2>
            <p className="section-sub">
              Chọn nhóm nghiệp vụ để xem thông tin cốt lõi. Mỗi khóa cần được xác nhận
              lịch học, học phí và hồ sơ trước khi đăng ký.
            </p>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-[260px_1fr]">
            <Card className="surface-card border-vtn-blue/10 p-4 shadow-none">
              <h3 className="text-sm font-black text-vtn-dark">Danh mục khóa học</h3>
              <div className="mt-4 grid gap-2">
                {courseCategories.map((item, index) => (
                  <button
                    key={item.label}
                    type="button"
                    aria-pressed={category === index}
                    className={cn(
                      "rounded-[8px] border px-3 py-2.5 text-left text-sm font-bold leading-snug transition-colors duration-200",
                      category === index
                        ? "border-vtn-blue bg-vtn-blue text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:border-vtn-blue/40 hover:bg-vtn-blue/5",
                    )}
                    onClick={() => setCategory(index)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </Card>

            <Card className="surface-card overflow-hidden border-vtn-blue/10 shadow-none">
              <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-slate-200 bg-white p-3">
                {universities.map((item, index) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={university === index}
                    className={cn(
                      "shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition-colors duration-200",
                      university === index
                        ? "border-vtn-blue bg-vtn-blue text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:border-vtn-blue/40 hover:bg-vtn-blue/5",
                    )}
                    onClick={() => setUniversity(index)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="grid gap-6 p-5 md:grid-cols-[minmax(0,1fr)_280px] md:p-6">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.12em] text-vtn-blue">
                    {selectedCategory}
                  </p>
                  <h3 className="mt-2 text-2xl font-black leading-tight text-vtn-dark">
                    Nghiệp vụ Văn thư - Lưu trữ (Khóa 29)
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-700">
                    Khóa học dành cho học viên cần bổ sung nghiệp vụ hành chính, văn thư
                    và lưu trữ. Tư vấn viên sẽ gửi thông tin chi tiết theo trường liên kết:
                    <strong> {universities[university]}</strong>.
                  </p>
                  <dl className="mt-5 grid gap-3">
                    {courseFacts.map((fact) => (
                      <div key={fact.label} className="rounded-[8px] border border-slate-200 bg-white p-4">
                        <dt className="text-xs font-black uppercase tracking-[0.08em] text-slate-500">
                          {fact.label}
                        </dt>
                        <dd className="mt-1 text-sm leading-6 text-vtn-dark">{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <Button className="btn-red h-11 px-5" onClick={openModal}>
                      Nhận tư vấn khóa này
                    </Button>
                    <Button
                      variant="outline"
                      className="h-11 rounded-full border-vtn-blue/25 bg-white px-5 font-bold text-vtn-blue hover:bg-vtn-blue/5"
                      onClick={openChat}
                    >
                      Hỏi nhanh trước khi đăng ký
                    </Button>
                  </div>
                  <p className="mt-4 text-xs leading-5 text-slate-600">
                    Tư vấn không đồng nghĩa với giữ chỗ hay yêu cầu thanh toán. Bạn chỉ
                    đăng ký khi đã kiểm tra đủ thông tin.
                  </p>
                </div>
                <div className="media-frame relative min-h-[260px]">
                  <Image
                    src="https://picsum.photos/seed/course-preview/520/620"
                    alt="Học viên tham gia lớp bồi dưỡng nghiệp vụ trực tuyến"
                    fill
                    sizes="(min-width: 768px) 280px, 100vw"
                    className="media-img"
                  />
                </div>
              </div>
            </Card>
          </div>
        </Container>
      </section>

      <section className="section-block bg-white">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="section-title">Hôm nay có gì mới?</h2>
            <p className="section-sub">
              Cập nhật lịch khai giảng, chính sách ưu đãi và thông tin giáo dục với nhãn
              nội dung rõ ràng.
            </p>
          </div>
          <div className="no-scrollbar mt-6 flex justify-start gap-2 overflow-x-auto px-1 sm:justify-center">
            {newsTabs.map((tab, index) => (
              <button
                key={tab}
                type="button"
                aria-pressed={newsTab === index}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition-colors duration-200",
                  newsTab === index
                    ? "border-vtn-blue bg-vtn-blue text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-vtn-blue/40 hover:bg-vtn-blue/5",
                )}
                onClick={() => setNewsTab(index)}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="mt-8 grid min-w-0 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredNews.slice(0, 6).map((post, index) => (
              <button
                key={`${post.title}-${index}`}
                type="button"
                className="interactive-card min-w-0 overflow-hidden rounded-[8px] border border-vtn-blue/10 bg-white text-left shadow-none"
                onClick={() => setSelectedPost(post)}
              >
                <div className="media-frame relative h-44 rounded-none">
                  <Image
                    src={`https://picsum.photos/seed/news${index + 1}/600/300`}
                    alt={`Minh họa bài viết: ${post.title}`}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="media-img"
                  />
                </div>
                <div className="min-w-0 p-5">
                  <span className="inline-flex rounded-full bg-vtn-soft px-3 py-1 text-[11px] font-black text-vtn-blue">
                    {post.tag}
                  </span>
                  <h3 className="mt-3 min-h-[48px] overflow-hidden text-sm font-black leading-snug text-vtn-dark">
                    {post.title}
                  </h3>
                  <p className="mt-3 text-xs leading-6 text-slate-600">{post.excerpt}</p>
                  <p className="mt-4 text-xs font-semibold text-slate-500">{post.meta}</p>
                </div>
              </button>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-block bg-vtn-lavender">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="section-title">Ưu đãi được nói rõ điều kiện</h2>
            <p className="section-sub">
              Mỗi ưu đãi cần được tư vấn viên xác nhận thời hạn, đối tượng áp dụng và
              chi phí thực tế trước khi học viên quyết định.
            </p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {offers.map((offer, index) => (
              <Card key={offer.title} className="surface-card overflow-hidden border-vtn-blue/10 shadow-none">
                <div className="media-frame relative h-48 rounded-none">
                  <Image
                    src={offer.imageUrl}
                    alt={`Minh họa ưu đãi: ${offer.title}`}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="media-img"
                  />
                </div>
                <div className="p-5">
                  <span className="inline-flex rounded-full bg-white px-3 py-1 text-[11px] font-black text-vtn-blue">
                    Ưu đãi {index + 1}
                  </span>
                  <h3 className="mt-3 text-base font-black leading-snug text-vtn-dark">{offer.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    Tư vấn viên sẽ gửi điều kiện áp dụng bằng nội dung rõ ràng trước khi
                    bạn xác nhận đăng ký.
                  </p>
                  <Button className="btn-red mt-5 h-10 px-5" onClick={openModal}>
                    Hỏi điều kiện ưu đãi
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-block bg-white">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="section-title">Học viên chọn Việt Tinh Nguyên vì sự rõ ràng</h2>
            <p className="section-sub">
              Số liệu được dùng như tín hiệu tham khảo, không thay thế việc học viên tự
              kiểm tra thông tin khóa học trước khi đăng ký.
            </p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <Card key={stat.label} className="surface-card border-vtn-blue/10 p-6 text-center shadow-none">
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-vtn-blue/10 text-vtn-blue">
                    <Icon className="h-7 w-7" strokeWidth={1.8} aria-hidden="true" />
                  </div>
                  <div className="mt-4 text-4xl font-black text-vtn-dark">
                    <StatCounter value={stat.value} />
                  </div>
                  <h3 className="mt-2 text-sm font-black text-vtn-dark">{stat.label}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{stat.description}</p>
                </Card>
              )
            })}
          </div>
        </Container>
      </section>

      <section className="section-block bg-vtn-lavender">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="section-title">Đăng ký dễ dàng, học tập an tâm</h2>
            <p className="section-sub">
              Quy trình được trình bày theo từng bước để bạn biết điều gì xảy ra trước,
              trong và sau khi đăng ký.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {processSteps.map((step, index) => {
              const Icon = step.icon
              return (
                <Card key={step.title} className="surface-card border-vtn-blue/10 p-5 shadow-none">
                  <div className="flex items-center justify-between gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-full bg-vtn-blue text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-black text-slate-500">Bước {index + 1}</span>
                  </div>
                  <h3 className="mt-5 text-base font-black leading-snug text-vtn-dark">{step.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{step.text}</p>
                </Card>
              )
            })}
          </div>
        </Container>
      </section>
      <BlogPostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </SitePageShell>
  )
}
