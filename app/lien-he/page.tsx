"use client"

import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Container } from "@/components/site/container"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { useConsultModal } from "@/components/site/consult-modal"
import { faqs } from "@/lib/site-data"

export default function ContactPage() {
  const { openChat } = useChatModal()
  const { openModal } = useConsultModal()
  return (
    <SitePageShell
      hero={{
        eyebrow: "Liên hệ & Hỗ trợ",
        title: (
          <>
            Câu hỏi <span className="text-vtn-blue">thường gặp</span>
          </>
        ),
        subtitle:
          "Giải đáp nhanh các thắc mắc phổ biến về học phí, chứng chỉ và quy trình. Vẫn cần hỗ trợ? Đội ngũ tư vấn luôn sẵn sàng.",
        actions: (
          <>
            <Button variant="lime" onClick={openModal}>Nhận tư vấn</Button>
            <Button variant="outline" className="h-11" onClick={openChat}>
              <MessageCircle className="h-4 w-4" />
              Chat ngay
            </Button>
          </>
        ),
      }}
    >
      <section className="px-4 pb-4 pt-2">
        <Accordion type="single" collapsible className="mx-auto max-w-3xl space-y-3">
          {faqs.map((faq, index) => (
            <AccordionItem key={faq.question} value={`item-${index}`} className="overflow-hidden rounded-2xl border border-vtn-line bg-white shadow-[var(--shadow-sm)]">
              <AccordionTrigger className="px-5 py-4 text-left text-[15px] font-bold text-vtn-ink hover:no-underline data-[state=open]:text-vtn-blue">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="px-5 pb-5 text-[15px] leading-7 text-vtn-muted">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="section">
        <h2 className="section-title">
          Thông tin <span className="accent">liên hệ</span>
        </h2>
        <Container className="mt-10">
          <div className="grid overflow-hidden rounded-3xl border border-vtn-line bg-white shadow-[var(--shadow-lg)] lg:grid-cols-2">
            <div className="min-h-[360px] bg-[#e8eef7]">
              <iframe
                src="https://www.google.com/maps?q=154%2F30%20Ph%E1%BA%A1m%20V%C4%83n%20Hai%2C%20Ph%C6%B0%E1%BB%9Dng%20T%C3%A2n%20S%C6%A1n%20H%C3%B2a%2C%20TP.HCM&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Bản đồ Việt Tinh Nguyên"
                className="h-full min-h-[360px] w-full border-0"
              />
            </div>
            <div className="bg-vtn-blue-ink p-8 text-white">
              <h3 className="text-xl font-extrabold text-white">Văn phòng tại TP. HCM</h3>
              <div className="mt-6 space-y-5 text-sm leading-7 text-white/85">
                <div className="flex gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-vtn-lime" />
                  <p>
                    <strong className="text-white">Văn phòng tuyển sinh:</strong> 154/30/3 Phạm Văn Hai,
                    Phường Tân Sơn Hòa, TP. Hồ Chí Minh.
                    <span className="mt-1 block text-xs text-white/55">
                      Vui lòng gọi trước để tư vấn viên hỗ trợ khi đến trực tiếp.
                    </span>
                  </p>
                </div>
                <div className="flex gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-vtn-lime" />
                  <p>
                    <strong className="text-white">Giờ làm việc:</strong> Thứ 2 - Thứ 6 (trừ lễ, Tết).
                    Sáng 9:00 - 12:00 · Chiều 13:30 - 17:30.
                  </p>
                </div>
                <div className="flex gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-vtn-lime" />
                  <p>
                    <strong className="text-white">Nhận hồ sơ online:</strong> 115/41/64 Lê Văn Sỹ,
                    Phường Phú Nhuận, TP. Hồ Chí Minh.
                  </p>
                </div>
                <a
                  href="tel:0382602840"
                  className="flex items-center justify-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  <Phone className="h-4 w-4 text-vtn-lime" />
                  Hotline: 038.260.2840 (Phòng Đào tạo)
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="px-4 pb-16">
        <Container className="max-w-3xl">
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-vtn-line bg-white p-8 text-center shadow-[var(--shadow-sm)] sm:flex-row sm:justify-between sm:text-left">
            <div>
              <h3 className="text-lg font-extrabold text-vtn-ink">Bạn cần hỗ trợ thêm?</h3>
              <p className="mt-1 text-sm text-vtn-muted">Gửi email hoặc chat trực tiếp với tư vấn viên.</p>
            </div>
            <div className="flex shrink-0 gap-3">
              <a
                href="mailto:hotro247@vietinhnguyen.com"
                className="btn-outline h-auto"
                aria-label="Gửi email hỗ trợ"
              >
                <Mail className="h-4 w-4" />
                Email
              </a>
              <button type="button" className="btn-blue h-auto" onClick={openChat}>
                <MessageCircle className="h-4 w-4" />
                Chat ngay
              </button>
            </div>
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
