"use client"

import { Mail, MapPin, MessageCircle, Search } from "lucide-react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Input } from "@/components/ui/input"
import { Container } from "@/components/site/container"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { faqs } from "@/lib/site-data"

export default function ContactPage() {
  const { openChat } = useChatModal()
  return (
    <SitePageShell
      mainClassName="site-surface"
      headerClassName="premium-hero"
      headerInnerClassName="min-h-[430px] pb-12 pt-32 md:pt-36"
      headerProps={{ logoVariant: "grid" }}
      headerContent={
        <Container className="text-center" data-reveal>
          <span className="eyebrow">Trung tâm hỗ trợ</span>
          <h1 className="mx-auto mt-6 max-w-4xl text-[44px] font-black leading-[1.04] text-vtn-dark md:text-[70px]">
            Câu hỏi thường gặp và thông tin liên hệ.
          </h1>
          <p className="section-sub centered">
            Tìm câu trả lời nhanh hoặc liên hệ đội tư vấn để được hỗ trợ hồ sơ, lịch học và chứng chỉ.
          </p>
        </Container>
      }
    >
      <section className="py-16 md:py-24">
        <Accordion type="single" collapsible className="relative mx-auto max-w-3xl space-y-4 px-4">
          {faqs.map((faq, index) => (
            <AccordionItem key={faq.question} value={`item-${index}`} className="bezel overflow-hidden" data-reveal style={{ transitionDelay: `${index * 60}ms` }}>
              <div className="bezel-core overflow-hidden">
                <AccordionTrigger className="px-6 py-5 text-left text-sm font-black text-vtn-dark hover:no-underline data-[state=open]:text-vtn-blue">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 text-sm leading-7 text-vtn-dark/70">
                  {faq.answer}
                </AccordionContent>
              </div>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="py-16 md:py-24">
        <Container>
          <div className="mx-auto max-w-3xl text-center" data-reveal>
            <span className="eyebrow">Thông tin liên hệ</span>
            <h2 className="section-title centered mt-5">Văn phòng tuyển sinh</h2>
          </div>
          <div className="mt-10 bezel overflow-hidden" data-reveal>
            <div className="bezel-core grid overflow-hidden lg:grid-cols-[1fr_1fr]">
              <div className="min-h-[380px] bg-[#e8eef0]">
                <iframe
                  src="https://www.google.com/maps?q=154%2F30%20Ph%E1%BA%A1m%20V%C4%83n%20Hai%2C%20Ph%C6%B0%E1%BB%9Dng%20T%C3%A2n%20S%C6%A1n%20H%C3%B2a%2C%20TP.HCM&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Bản đồ Việt Tinh Nguyên"
                  className="h-full min-h-[380px] w-full border-0"
                />
              </div>
              <div className="bg-vtn-blue-deep p-7 text-white md:p-9">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-vtn-lime text-vtn-blue">
                  <MapPin className="h-5 w-5" strokeWidth={1.45} />
                </span>
                <h3 className="mt-6 text-2xl font-black">Tại TP. HCM</h3>
                <div className="mt-6 space-y-5 text-sm leading-7 text-white/80">
                  <p>
                    <strong>Văn phòng tuyển sinh:</strong> 154/30/3 Phạm Văn Hai, Phường Tân Sơn Hòa, Thành phố Hồ Chí Minh
                  </p>
                  <p>
                    <strong>Thời gian làm việc:</strong> thứ 2 đến thứ 6, từ 9:00 - 12:00 và 13:30 - 17:30.
                    <span className="mt-2 block text-xs text-white/50">
                      Khi đến trực tiếp, vui lòng gọi trước tư vấn viên để được hỗ trợ đúng hồ sơ.
                    </span>
                  </p>
                  <p>
                    <strong>Nhận hồ sơ online:</strong> 115/41/64 Lê Văn Sỹ, Phường Phú Nhuận, Thành phố Hồ Chí Minh.
                  </p>
                  <div className="rounded-full bg-white/10 px-5 py-3 text-center text-sm font-black text-white">
                    Hotline: 038.260.2840
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="pb-24">
        <Container>
          <div className="bezel" data-reveal>
            <div className="bezel-core flex flex-wrap items-center justify-center gap-4 p-6">
              <span className="text-sm font-black text-vtn-dark">Bạn cần hỗ trợ thêm</span>
              <a
                href="mailto:hotro247@vietinhnguyen.com"
                className="grid h-12 w-12 place-items-center rounded-full bg-vtn-lime text-vtn-blue motion-smooth hover:-translate-y-1"
                aria-label="Gửi email hỗ trợ"
              >
                <Mail className="h-5 w-5" strokeWidth={1.45} />
              </a>
              <button
                type="button"
                className="grid h-12 w-12 place-items-center rounded-full bg-vtn-lime text-vtn-blue motion-smooth hover:-translate-y-1"
                aria-label="Mở chat hỗ trợ"
                onClick={openChat}
              >
                <MessageCircle className="h-5 w-5" strokeWidth={1.45} />
              </button>
              <button
                type="button"
                className="flex min-w-[260px] items-center gap-2 rounded-full bg-vtn-blue px-4 py-3 text-white motion-smooth hover:bg-vtn-blue-deep"
                onClick={openChat}
                aria-label="Tìm thông tin"
              >
                <Input className="h-7 border-0 bg-transparent px-0 text-xs text-white ring-0 placeholder:text-white/70 focus-visible:ring-0" placeholder="Bạn muốn tìm thông tin gì" readOnly />
                <Search className="h-4 w-4 shrink-0" strokeWidth={1.45} />
              </button>
            </div>
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
