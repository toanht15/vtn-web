"use client"

import { Mail, MapPin, MessageCircle, Phone, Search } from "lucide-react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Container } from "@/components/site/container"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { faqs } from "@/lib/site-data"

const contactCards = [
  {
    title: "Phòng Đào tạo",
    text: "038.260.2840",
    note: "Hỗ trợ lịch học, hồ sơ và thông tin chứng chỉ.",
    icon: Phone,
  },
  {
    title: "Email hỗ trợ",
    text: "hotro247@vietinhnguyen.com",
    note: "Phù hợp khi bạn cần gửi hồ sơ hoặc câu hỏi chi tiết.",
    icon: Mail,
  },
  {
    title: "Văn phòng tuyển sinh",
    text: "154/30/3 Phạm Văn Hai, Phường Tân Sơn Hòa, TP. Hồ Chí Minh",
    note: "Vui lòng liên hệ trước khi đến để được hướng dẫn đúng bộ phận.",
    icon: MapPin,
  },
]

export default function ContactPage() {
  const { openChat } = useChatModal()
  return (
    <SitePageShell
      headerClassName="relative overflow-hidden bg-vtn-lavender"
      headerBackground={
        <>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#eff6ff_0%,#f8fafc_72%,#fff7ed_100%)]" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-vtn-graybar/70" />
        </>
      }
      headerProps={{ logoVariant: "grid" }}
      headerContent={
        <Container className="relative z-10 pb-12 pt-10 text-center">
          <span className="inline-flex rounded-full border border-vtn-blue/20 bg-white px-3 py-1.5 text-xs font-bold text-vtn-blue">
            Hỗ trợ trước và sau đăng ký
          </span>
          <h1 className="mx-auto mt-5 max-w-3xl text-[clamp(34px,6vw,58px)] font-black leading-[1.07] text-vtn-dark">
            Câu hỏi thường gặp và thông tin liên hệ
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-slate-700">
            Bạn có thể kiểm tra thông tin khóa học, hồ sơ và lịch làm việc trước khi
            gửi yêu cầu tư vấn.
          </p>
        </Container>
      }
    >
      <section className="section-block bg-white">
        <Container>
          <div className="mx-auto max-w-3xl">
            <h2 className="section-title">Câu hỏi thường gặp</h2>
            <Accordion type="single" collapsible className="mt-8 space-y-3">
              {faqs.map((faq, index) => (
                <AccordionItem key={faq.question} value={`item-${index}`} className="surface-card overflow-hidden border-vtn-blue/10 bg-white">
                  <AccordionTrigger className="px-5 py-4 text-left text-sm font-black text-vtn-dark transition-colors duration-200 hover:bg-vtn-blue/5 hover:no-underline data-[state=open]:bg-vtn-soft">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="bg-white px-5 py-4 text-sm leading-7 text-slate-700">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </Container>
      </section>

      <section className="section-block bg-vtn-lavender">
        <h2 className="section-title">Thông tin liên hệ</h2>
        <Container className="mt-8">
          <div className="grid gap-4 md:grid-cols-3">
            {contactCards.map((item) => {
              const Icon = item.icon
              return (
                <Card key={item.title} className="surface-card border-vtn-blue/10 p-5 shadow-none">
                  <div className="grid h-11 w-11 place-items-center rounded-full bg-vtn-blue/10 text-vtn-blue">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-black text-vtn-dark">{item.title}</h3>
                  <p className="mt-2 text-sm font-bold leading-6 text-vtn-dark">{item.text}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{item.note}</p>
                </Card>
              )
            })}
          </div>

          <div className="soft-panel mt-8 grid overflow-hidden bg-white lg:grid-cols-[1fr_1fr]">
            <div className="min-h-[350px] bg-slate-200">
              <iframe
                src="https://www.google.com/maps?q=154%2F30%20Ph%E1%BA%A1m%20V%C4%83n%20Hai%2C%20Ph%C6%B0%E1%BB%9Dng%20T%C3%A2n%20S%C6%A1n%20H%C3%B2a%2C%20TP.HCM&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Bản đồ Việt Tinh Nguyên"
                className="h-full min-h-[350px] w-full border-0"
              />
            </div>
            <div className="p-6 sm:p-7">
              <h3 className="text-xl font-black text-vtn-dark">Lưu ý khi liên hệ trực tiếp</h3>
              <div className="mt-5 space-y-5 text-sm leading-7 text-slate-700">
                <p>
                  <strong>Thời gian làm việc:</strong> từ thứ 2 đến thứ 6, 9:00 - 12:00
                  và 13:30 - 17:30, trừ ngày lễ.
                </p>
                <p>
                  Khi đến văn phòng tuyển sinh, vui lòng gọi trước để tư vấn viên xác
                  nhận người phụ trách và giấy tờ cần mang theo.
                </p>
                <p>
                  Hồ sơ online được tiếp nhận qua email hoặc kênh tư vấn. Tư vấn viên
                  sẽ xác nhận lại từng bước trước khi bạn gửi bản cứng.
                </p>
                <Button className="btn-red h-11 px-5" onClick={openChat}>
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Hỏi hỗ trợ ngay
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="mx-auto mb-12 flex max-w-4xl flex-wrap items-center justify-center gap-4 px-4">
        <span className="text-sm font-black text-vtn-dark">Bạn cần hỗ trợ thêm</span>
        <a
          href="mailto:hotro247@vietinhnguyen.com"
          className="icon-button grid h-11 w-11 place-items-center rounded-full bg-vtn-soft text-vtn-blue hover:bg-vtn-blue/10"
          aria-label="Gửi email hỗ trợ"
        >
          <Mail className="h-5 w-5" aria-hidden="true" />
        </a>
        <button
          type="button"
          className="icon-button grid h-11 w-11 place-items-center rounded-full bg-vtn-soft text-vtn-blue hover:bg-vtn-blue/10"
          aria-label="Mở chat hỗ trợ"
          onClick={openChat}
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="flex min-h-11 min-w-[260px] items-center gap-2 rounded-full border border-vtn-blue/25 bg-white px-4 py-2 text-vtn-blue transition-colors duration-200 hover:bg-vtn-blue/5"
          onClick={openChat}
          aria-label="Tìm thông tin hỗ trợ"
        >
          <span className="flex-1 text-left text-xs font-bold">Tìm thông tin hỗ trợ</span>
          <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </button>
      </section>
    </SitePageShell>
  )
}
