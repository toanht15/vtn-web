"use client"

import { Clock3, Mail, MapPin, MessageCircle, Phone, Search } from "lucide-react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Container } from "@/components/site/container"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { faqs } from "@/lib/site-data"

export default function ContactPage() {
  const { openChat } = useChatModal()
  return (
    <SitePageShell
      headerClassName="relative overflow-hidden bg-slate-950 text-white"
      headerBackground={<div className="absolute inset-0 bg-[linear-gradient(120deg,#0f172a_0%,#1e3a8a_62%,#0369a1_100%)]" />}
      headerProps={{ logoVariant: "grid", lightLogo: true }}
      headerContent={
        <Container className="relative z-10 grid min-h-[360px] gap-8 pb-14 pt-12 lg:grid-cols-[1fr_360px] lg:items-end">
          <div>
            <span className="eyebrow border-white/15 bg-white/10 text-white">Liên hệ & hỗ trợ</span>
            <h1 className="mt-6 max-w-3xl text-[38px] font-black leading-tight text-white sm:text-[52px]">
              Cần xác nhận khóa học, hồ sơ hay chứng chỉ?
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-white/75">
              Đội ngũ tư vấn hỗ trợ học viên trước, trong và sau khóa học qua hotline,
              email hoặc chat trực tuyến.
            </p>
          </div>
          <div className="surface-card border-white/10 bg-white p-5 text-slate-950">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-indigo-50 text-vtn-purple">
                <Phone className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-black uppercase text-vtn-blue">Hotline phòng đào tạo</p>
                <p className="mt-1 text-xl font-black">038.260.2840</p>
              </div>
            </div>
            <button type="button" className="btn-primary mt-5 inline-flex w-full items-center justify-center gap-2" onClick={openChat}>
              Chat với tư vấn viên
              <MessageCircle className="h-4 w-4" />
            </button>
          </div>
        </Container>
      }
    >
      <section className="section-band">
        <h2 className="section-title">Câu hỏi thường gặp</h2>
        <p className="section-sub">Những thắc mắc phổ biến về học phí, chứng chỉ, lịch học và hồ sơ trong quá trình đăng ký.</p>
        <Container className="mt-9">
          <Accordion type="single" collapsible className="mx-auto max-w-3xl space-y-3">
            {faqs.map((faq, index) => (
              <AccordionItem key={faq.question} value={`item-${index}`} className="soft-card overflow-hidden border">
                <AccordionTrigger className="px-5 py-4 text-left text-sm font-black text-slate-950 hover:no-underline data-[state=open]:bg-indigo-50">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="bg-white px-5 py-4 text-sm leading-7 text-slate-600">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Container>
      </section>

      <section className="section-band bg-white">
        <h2 className="section-title">Thông tin liên hệ</h2>
        <Container className="mt-9">
          <div className="surface-card grid overflow-hidden lg:grid-cols-[1.08fr_.92fr]">
            <div className="min-h-[360px] bg-slate-100">
              <iframe
                src="https://www.google.com/maps?q=154%2F30%20Ph%E1%BA%A1m%20V%C4%83n%20Hai%2C%20Ph%C6%B0%E1%BB%9Dng%20T%C3%A2n%20S%C6%A1n%20H%C3%B2a%2C%20TP.HCM&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Bản đồ Việt Tinh Nguyên"
                className="h-full min-h-[360px] w-full border-0"
              />
            </div>
            <div className="bg-slate-950 p-7 text-white sm:p-9">
              <h3 className="text-2xl font-black">Tại TP. HCM</h3>
              <div className="mt-6 space-y-5 text-sm leading-7 text-white/75">
                <div className="flex gap-3">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-vtn-lime" />
                  <p>
                    <strong className="text-white">Văn phòng tuyển sinh:</strong> 154/30/3 Phạm Văn Hai,
                    Phường Tân Sơn Hòa, Thành phố Hồ Chí Minh
                  </p>
                </div>
                <div className="flex gap-3">
                  <Clock3 className="mt-1 h-5 w-5 shrink-0 text-vtn-lime" />
                  <p>
                    <strong className="text-white">Thời gian làm việc:</strong> thứ 2 đến thứ 6,
                    9:00 - 12:00 và 13:30 - 17:30.
                    <span className="mt-2 block text-xs text-white/55">
                      Khi đến trực tiếp, vui lòng gọi trước để tư vấn viên hỗ trợ hồ sơ.
                    </span>
                  </p>
                </div>
                <div className="flex gap-3">
                  <Mail className="mt-1 h-5 w-5 shrink-0 text-vtn-lime" />
                  <p>
                    <strong className="text-white">Email hỗ trợ:</strong> hotro247@vietinhnguyen.com
                    <span className="mt-2 block text-xs text-white/55">
                      Nhận hồ sơ online tại 115/41/64 Lê Văn Sỹ, Phường Phú Nhuận, TP. Hồ Chí Minh.
                    </span>
                  </p>
                </div>
                <div className="rounded-lg bg-white/10 px-5 py-4 text-center text-base font-black text-white">
                  Hotline: 038.260.2840
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-4 px-4 py-12">
        <span className="text-sm font-black text-slate-950">Bạn cần hỗ trợ thêm</span>
        <a
          href="mailto:hotro247@vietinhnguyen.com"
          className="grid h-11 w-11 place-items-center rounded-full bg-indigo-50 text-vtn-purple transition hover:bg-indigo-100"
          aria-label="Gửi email hỗ trợ"
        >
          <Mail className="h-5 w-5" />
        </a>
        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-full bg-indigo-50 text-vtn-purple transition hover:bg-indigo-100"
          aria-label="Mở chat hỗ trợ"
          onClick={openChat}
        >
          <MessageCircle className="h-5 w-5" />
        </button>
        <button
          type="button"
          className="btn-secondary inline-flex min-w-[260px] items-center gap-2"
          onClick={openChat}
          aria-label="Tìm thông tin"
        >
          <span className="flex-1 text-left text-xs">Bạn muốn tìm thông tin gì</span>
          <Search className="h-4 w-4 shrink-0" />
        </button>
      </section>
    </SitePageShell>
  )
}
