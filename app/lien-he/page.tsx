"use client"

import { Mail, MessageCircle, Phone, Search } from "lucide-react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Container } from "@/components/site/container"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { faqs } from "@/lib/site-data"

export default function ContactPage() {
  const { openChat } = useChatModal()

  return (
    <SitePageShell
      headerClassName="relative overflow-hidden bg-vtn-purple"
      headerProps={{ logoVariant: "grid", lightLogo: true }}
      headerBackground={
        <>
          <div className="hero-dots absolute inset-0" />
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-vtn-lime/25 blur-[70px]" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-white/10 blur-[60px]" />
        </>
      }
      headerContent={
        <div className="pb-12 pt-3 text-center text-white">
          <h1 className="text-[clamp(26px,4vw,42px)] font-black tracking-tight">
            Câu hỏi thường gặp
          </h1>
          <p className="mt-2 text-[14px] text-white/70">
            Tìm câu trả lời nhanh cho mọi thắc mắc về khóa học và dịch vụ
          </p>
        </div>
      }
    >
      {/* FAQ */}
      <section className="-mt-5 px-4 pb-14">
        <Accordion
          type="single"
          collapsible
          className="relative z-20 mx-auto max-w-3xl space-y-3"
        >
          {faqs.map((faq, index) => (
            <AccordionItem
              key={faq.question}
              value={`item-${index}`}
              className="overflow-hidden rounded-[20px] border-0 shadow-[0_4px_20px_rgba(81,66,243,.12)]"
            >
              <AccordionTrigger className="bg-vtn-purple px-6 py-4 text-left text-[13.5px] font-black text-white hover:bg-[#4636e8] hover:no-underline data-[state=open]:bg-[#4636e8]">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="bg-white px-6 py-5 text-[13.5px] leading-7 text-vtn-dark/75">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* Contact info */}
      <section className="bg-vtn-lavender py-14">
        <h2 className="section-title">Thông tin liên hệ</h2>
        <Container className="mt-8">
          <div className="overflow-hidden rounded-[24px] bg-white shadow-[0_4px_32px_rgba(0,0,0,.1)] lg:grid lg:grid-cols-2">
            {/* Map */}
            <div className="min-h-[350px] bg-[#e8eef0]">
              <iframe
                src="https://www.google.com/maps?q=154%2F30%20Ph%E1%BA%A1m%20V%C4%83n%20Hai%2C%20Ph%C6%B0%E1%BB%9Dng%20T%C3%A2n%20S%C6%A1n%20H%C3%B2a%2C%20TP.HCM&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Bản đồ Việt Tinh Nguyên"
                className="h-full min-h-[350px] w-full border-0"
              />
            </div>

            {/* Info */}
            <div className="bg-vtn-dark p-7 text-white">
              <h3 className="text-xl font-black">Tại TP. Hồ Chí Minh</h3>

              <div className="mt-6 space-y-5">
                <div className="flex gap-3 text-sm leading-7">
                  <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-vtn-purple/40">
                    <MessageCircle className="h-4 w-4" />
                  </div>
                  <div className="text-white/80">
                    <p className="font-bold text-white">Văn phòng tuyển sinh</p>
                    <p>154/30/3 Phạm Văn Hai, Phường Tân Sơn Hòa, TP. Hồ Chí Minh</p>
                    <p className="mt-1 text-xs text-white/50">
                      Làm việc thứ 2–6 · 9:00–12:00 và 13:30–17:30
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 text-sm leading-7">
                  <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-vtn-purple/40">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="text-white/80">
                    <p className="font-bold text-white">Nhận hồ sơ online</p>
                    <p>115/41/64 Lê Văn Sỹ, Phường Phú Nhuận, TP. Hồ Chí Minh</p>
                    <p className="mt-1 text-xs text-white/50">
                      Lưu ý: Chỉ nhận hồ sơ trực tiếp tại văn phòng tuyển sinh.
                    </p>
                  </div>
                </div>

                <a
                  href="tel:0382602840"
                  className="flex items-center justify-center gap-2 rounded-2xl bg-vtn-lime px-5 py-3.5 text-sm font-black text-vtn-dark transition hover:bg-[#c8ee00]"
                >
                  <Phone className="h-4 w-4" />
                  Hotline: 038.260.2840 (Phòng Đào tạo)
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Support channels */}
      <section className="py-12">
        <Container>
          <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-[0_2px_16px_rgba(81,66,243,.1)] text-center">
            <h2 className="text-lg font-black text-vtn-dark">Bạn cần thêm hỗ trợ?</h2>
            <p className="mt-2 text-[13.5px] text-vtn-dark/60">
              Đội ngũ tư vấn sẵn sàng phản hồi trong vòng 2 giờ
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href="mailto:hotro247@vietinhnguyen.com"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-vtn-lime px-5 text-sm font-bold text-vtn-dark transition hover:bg-[#c8ee00]"
                aria-label="Gửi email hỗ trợ"
              >
                <Mail className="h-4 w-4" />
                Email hỗ trợ
              </a>
              <button
                type="button"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-vtn-lime px-5 text-sm font-bold text-vtn-dark transition hover:bg-[#c8ee00]"
                onClick={openChat}
              >
                <MessageCircle className="h-4 w-4" />
                Chat trực tuyến
              </button>
              <button
                type="button"
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-vtn-purple px-5 text-sm font-bold text-white transition hover:bg-[#4636e8]"
                onClick={openChat}
              >
                <Search className="h-4 w-4" />
                Tìm thông tin khóa học
              </button>
            </div>
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
