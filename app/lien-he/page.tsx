"use client"

import { Mail, MessageCircle, Search } from "lucide-react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Container } from "@/components/site/container"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { faqs } from "@/lib/site-data"

export default function ContactPage() {
  const { openChat } = useChatModal()
  return (
    <SitePageShell
      headerProps={{ logoVariant: "grid", lightLogo: true }}
      headerContent={
        <div className="hero-page-content">
          <h1 className="hero-page-title">Câu hỏi thường gặp</h1>
        </div>
      }
    >
      <section className="-mt-7 px-4">
        <Accordion type="single" collapsible className="relative z-20 mx-auto max-w-3xl space-y-3">
          {faqs.map((faq, index) => (
            <AccordionItem key={faq.question} value={`item-${index}`} className="surface-card overflow-hidden rounded-2xl">
              <AccordionTrigger className="primary-panel px-5 py-4 text-left text-sm font-extrabold text-white hover:no-underline data-[state=open]:bg-blue-800">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="bg-white px-5 py-4 text-[15px] leading-7 text-slate-700">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="py-16 md:py-24">
        <h2 className="section-title">Thông tin liên hệ</h2>
        <p className="section-sub">
          Ghé văn phòng tuyển sinh hoặc gọi hotline — đội ngũ tư vấn luôn sẵn
          sàng hỗ trợ bạn trong giờ làm việc
        </p>
        <Container className="mt-12">
          <div className="surface-panel grid overflow-hidden rounded-2xl lg:grid-cols-[1fr_1fr]">
            <div className="min-h-[350px] bg-[#e8eef0]">
              <iframe
                src="https://www.google.com/maps?q=154%2F30%20Ph%E1%BA%A1m%20V%C4%83n%20Hai%2C%20Ph%C6%B0%E1%BB%9Dng%20T%C3%A2n%20S%C6%A1n%20H%C3%B2a%2C%20TP.HCM&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Bản đồ Việt Tinh Nguyên"
                className="h-full min-h-[350px] w-full border-0"
              />
            </div>
            <div className="primary-panel p-7">
              <h3 className="text-xl font-extrabold text-white">Tại TP. HCM</h3>
              <div className="mt-5 space-y-5 text-[15px] leading-7 text-white/86">
                <p>
                  <strong>Văn phòng tuyển sinh:</strong> 154/30/3 Phạm Văn Hai, Phường Tân
                  Sơn Hòa, Thành phố Hồ Chí Minh
                </p>
                <p>
                  <strong>Thời gian làm việc: từ thứ 2 đến thứ 6</strong> (trừ thứ 7, Chủ
                  nhật và các ngày lễ) | Từ 9:00 - 12:00 sáng đến 13:30 - 17:30
                  <span className="mt-2 block text-xs text-white/75">
                    Lưu ý: Khi đến trực tiếp Văn phòng tuyển sinh vui lòng mặc trang phục
                    lịch sự với gọi trước tư vấn viên hỗ trợ.
                  </span>
                </p>
                <p>
                  <strong>Nhận hồ sơ online:</strong> 115/41/64 Lê Văn Sỹ, Phường Phú Nhuận,
                  Thành phố Hồ Chí Minh.
                  <span className="mt-2 block text-xs text-white/75">
                    Lưu ý: Nếu hồ sơ trực tiếp vui lòng đến Văn phòng tuyển sinh, không
                    nhận hồ sơ trực tiếp tại địa chỉ này.
                  </span>
                </p>
                <div className="rounded-full bg-vtn-secondary px-5 py-3 text-center text-sm font-extrabold text-vtn-ink">
                  Hotline: 038.260.2840 (Phòng Đào tạo)
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="relative mx-auto mb-12 flex max-w-4xl flex-wrap items-center justify-center gap-4 px-4">
        <span className="text-sm font-extrabold text-vtn-ink">Bạn cần hỗ trợ thêm</span>
        <a
          href="mailto:hotro247@vietinhnguyen.com"
          className="has-tooltip grid h-11 w-11 place-items-center rounded-full bg-vtn-secondary text-vtn-ink transition hover:bg-vtn-secondary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Gửi email hỗ trợ"
          title="Gửi email hỗ trợ"
          data-tooltip="Gửi email hỗ trợ"
        >
          <Mail className="h-5 w-5" />
        </a>
        <button
          type="button"
          className="has-tooltip grid h-11 w-11 place-items-center rounded-full bg-vtn-secondary text-vtn-ink transition hover:bg-vtn-secondary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Mở chat hỗ trợ"
          onClick={() => openChat()}
          title="Mở chat hỗ trợ"
          data-tooltip="Mở chat hỗ trợ"
        >
          <MessageCircle className="h-5 w-5" />
        </button>
        <button
          type="button"
          className="primary-panel flex min-h-11 min-w-[260px] items-center gap-2 rounded-full px-4 py-2 text-white transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => openChat()}
          aria-label="Tìm thông tin"
        >
          <span className="flex-1 text-left text-xs text-white/70">Bạn muốn tìm thông tin gì</span>
          <Search className="h-3.5 w-3.5 shrink-0" />
        </button>
      </section>
    </SitePageShell>
  )
}
