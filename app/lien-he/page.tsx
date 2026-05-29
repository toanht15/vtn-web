"use client"

import { Mail, MessageCircle, Search } from "lucide-react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Input } from "@/components/ui/input"
import { Container } from "@/components/site/container"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { faqs } from "@/lib/site-data"

export default function ContactPage() {
  return (
    <main>
      <section className="relative overflow-hidden bg-vtn-lavender">
        <div className="absolute left-1/2 top-0 h-[260px] w-[620px] -translate-x-1/2 rounded-b-[60%] bg-vtn-red" />
        <div className="relative z-10">
          <SiteHeader logoVariant="grid" />
          <h1 className="pb-16 pt-12 text-center text-[34px] font-black text-white">
            Câu hỏi thường gặp
          </h1>
        </div>
      </section>

      <section className="-mt-7 px-4">
        <Accordion type="single" collapsible className="relative z-20 mx-auto max-w-3xl overflow-hidden rounded-[22px] bg-white shadow-xl">
          {faqs.map((faq, index) => (
            <AccordionItem key={faq.question} value={`item-${index}`} className="border-white/10">
              <AccordionTrigger className="bg-vtn-purple px-5 py-4 text-left text-sm font-black text-white hover:no-underline data-[state=open]:bg-[#4636e8]">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="bg-white px-5 py-4 text-sm leading-7 text-[#4e4a61]">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="py-14">
        <h2 className="section-title">Thông tin liên hệ</h2>
        <Container className="mt-8">
          <div className="grid overflow-hidden rounded-[24px] bg-white shadow-xl lg:grid-cols-[1fr_1fr]">
            <div className="min-h-[350px] bg-[#e8eef0]">
              <iframe
                src="https://www.google.com/maps?q=154%2F30%20Ph%E1%BA%A1m%20V%C4%83n%20Hai%2C%20Ph%C6%B0%E1%BB%9Dng%20T%C3%A2n%20S%C6%A1n%20H%C3%B2a%2C%20TP.HCM&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Bản đồ Việt Tinh Nguyên"
                className="h-full min-h-[350px] w-full border-0"
              />
            </div>
            <div className="p-7">
              <h3 className="text-xl font-black text-vtn-purple">Tại TP. HCM</h3>
              <div className="mt-5 space-y-5 text-sm leading-7">
                <p>
                  <strong>Văn phòng tuyển sinh:</strong> 154/30/3 Phạm Văn Hai, Phường Tân
                  Sơn Hòa, Thành phố Hồ Chí Minh
                </p>
                <p>
                  <strong>Thời gian làm việc: từ thứ 2 đến thứ 6</strong> (trừ thứ 7, Chủ
                  nhật và các ngày lễ) | Từ 9:00 - 12:00 sáng đến 13:30 - 17:30
                  <span className="mt-2 block text-xs text-[#777]">
                    Lưu ý: Khi đến trực tiếp Văn phòng tuyển sinh vui lòng mặc trang phục
                    lịch sự với gọi trước tư vấn viên hỗ trợ.
                  </span>
                </p>
                <p>
                  <strong>Nhận hồ sơ online:</strong> 115/41/64 Lê Văn Sỹ, Phường Phú Nhuận,
                  Thành phố Hồ Chí Minh.
                  <span className="mt-2 block text-xs text-[#777]">
                    Lưu ý: Nếu hồ sơ trực tiếp vui lòng đến Văn phòng tuyển sinh, không
                    nhận hồ sơ trực tiếp tại địa chỉ này.
                  </span>
                </p>
                <div className="rounded-full bg-vtn-dark px-5 py-3 text-center text-sm font-black text-white">
                  Hotline: 038.260.2840 (Phòng Đào tạo)
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="relative mx-auto mb-12 flex max-w-4xl flex-wrap items-center justify-center gap-4 px-4">
        <span className="text-sm font-black">Bạn cần hỗ trợ thêm</span>
        <span className="grid h-11 w-11 place-items-center rounded-full bg-vtn-lime text-vtn-purple">
          <Mail className="h-5 w-5" />
        </span>
        <span className="grid h-11 w-11 place-items-center rounded-full bg-vtn-lime text-vtn-purple">
          <MessageCircle className="h-5 w-5" />
        </span>
        <div className="flex min-w-[260px] items-center gap-2 rounded-full bg-vtn-purple px-4 py-2 text-white">
          <Input className="h-8 border-0 bg-transparent px-0 text-xs text-white placeholder:text-white/70 focus-visible:ring-0" placeholder="Bạn muốn tìm thông tin gì" />
          <Search className="h-3.5 w-3.5" />
        </div>
        <div className="deco-bar deco-left left-auto right-0 top-1/2 hidden md:block" />
      </section>

      <SiteFooter />
    </main>
  )
}
