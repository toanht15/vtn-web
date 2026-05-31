"use client"

import { useState, type FormEvent } from "react"
import { Mail, MessageCircle, Search } from "lucide-react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Container } from "@/components/site/container"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { faqs } from "@/lib/site-data"

export function ContactClient() {
  const { openChat } = useChatModal()
  const [formStatus, setFormStatus] = useState<"idle" | "success" | "error">("idle")

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    if (!form.get("contact-name") || !form.get("contact-phone")) {
      setFormStatus("error")
      return
    }
    e.currentTarget.reset()
    setFormStatus("success")
  }
  return (
    <SitePageShell
      headerClassName="relative overflow-hidden bg-vtn-lavender"
      headerBackground={
        <div className="absolute inset-x-0 top-0 h-[260px] bg-vtn-purple" />
      }
      headerProps={{ logoVariant: "grid", lightLogo: true }}
      headerContent={
        <h1 className="pb-16 pt-12 text-center text-[34px] font-black text-white">
          Câu hỏi thường gặp
        </h1>
      }
    >
      <section className="-mt-7 px-4">
        <Accordion type="single" collapsible className="relative z-20 mx-auto max-w-3xl space-y-3">
          {faqs.map((faq, index) => (
            <AccordionItem key={faq.question} value={`item-${index}`} className="overflow-hidden rounded-[22px] border-0 shadow-xl">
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
            <div className="bg-vtn-dark p-7">
              <h3 className="text-xl font-black text-white">Tại TP. HCM</h3>
              <div className="mt-5 space-y-5 text-sm leading-7 text-white/85">
                <p>
                  <strong>Văn phòng tuyển sinh:</strong> 154/30/3 Phạm Văn Hai, Phường Tân
                  Sơn Hòa, Thành phố Hồ Chí Minh
                </p>
                <p>
                  <strong>Thời gian làm việc: từ thứ 2 đến thứ 6</strong> (trừ thứ 7, Chủ
                  nhật và các ngày lễ) | Từ 9:00 - 12:00 sáng đến 13:30 - 17:30
                  <span className="mt-2 block text-xs text-white/70">
                    Lưu ý: Khi đến trực tiếp Văn phòng tuyển sinh vui lòng mặc trang phục
                    lịch sự với gọi trước tư vấn viên hỗ trợ.
                  </span>
                </p>
                <p>
                  <strong>Nhận hồ sơ online:</strong> 115/41/64 Lê Văn Sỹ, Phường Phú Nhuận,
                  Thành phố Hồ Chí Minh.
                  <span className="mt-2 block text-xs text-white/70">
                    Lưu ý: Nếu hồ sơ trực tiếp vui lòng đến Văn phòng tuyển sinh, không
                    nhận hồ sơ trực tiếp tại địa chỉ này.
                  </span>
                </p>
                <div className="rounded-full bg-white/10 px-5 py-3 text-center text-sm font-black text-white">
                  Hotline: 038.260.2840 (Phòng Đào tạo)
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-14">
        <h2 className="section-title">Gửi yêu cầu liên hệ</h2>
        <p className="section-sub">
          Để lại thông tin, tư vấn viên sẽ liên hệ lại trong vòng 24 giờ trong ngày làm việc.
        </p>
        <Container className="mt-8 max-w-2xl">
          <form
            className="overflow-hidden rounded-[24px] bg-white shadow-xl"
            onSubmit={handleSubmit}
          >
            <div className="bg-vtn-purple px-7 py-5">
              <h3 className="text-lg font-black text-white">Thông tin liên hệ</h3>
            </div>
            <div className="space-y-5 p-7">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="contact-name" className="text-sm font-bold">Họ và tên <span className="text-vtn-red">*</span></Label>
                  <Input id="contact-name" name="contact-name" className="mt-2 h-11" placeholder="Nguyễn Văn A" />
                </div>
                <div>
                  <Label htmlFor="contact-phone" className="text-sm font-bold">Số điện thoại <span className="text-vtn-red">*</span></Label>
                  <Input id="contact-phone" name="contact-phone" type="tel" className="mt-2 h-11" placeholder="038.260.2840" />
                </div>
              </div>
              <div>
                <Label htmlFor="contact-course" className="text-sm font-bold">Khoá học quan tâm</Label>
                <Input id="contact-course" name="contact-course" className="mt-2 h-11" placeholder="Ví dụ: Nghiệp vụ sư phạm, Văn thư lưu trữ…" />
              </div>
              <div>
                <Label htmlFor="contact-message" className="text-sm font-bold">Nội dung</Label>
                <textarea
                  id="contact-message"
                  name="contact-message"
                  rows={4}
                  className="mt-2 w-full resize-none rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  placeholder="Cho chúng tôi biết thêm về nhu cầu của bạn…"
                />
              </div>

              {formStatus === "error" && (
                <p className="text-sm font-bold text-vtn-red">Vui lòng điền họ tên và số điện thoại.</p>
              )}
              {formStatus === "success" && (
                <p className="rounded-xl bg-vtn-lime/30 px-4 py-3 text-sm font-bold text-vtn-dark">
                  Đã gửi thành công! Tư vấn viên sẽ liên hệ lại trong vòng 24 giờ.
                </p>
              )}

              <Button variant="primary" type="submit" className="w-full">
                GỬI YÊU CẦU
              </Button>
            </div>
          </form>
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
        <button
          type="button"
          className="flex min-w-[260px] items-center gap-2 rounded-full bg-vtn-purple px-4 py-2 text-white"
          onClick={openChat}
          aria-label="Mở trợ lý tư vấn"
        >
          <span className="flex-1 text-left text-xs text-white/80">Bạn muốn tìm thông tin gì</span>
          <Search className="h-3.5 w-3.5" />
        </button>
      </section>
    </SitePageShell>
  )
}
