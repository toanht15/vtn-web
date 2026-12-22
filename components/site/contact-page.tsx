"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { ConsultButton } from "@/components/site/consult-button"
import { Container } from "@/components/site/container"
import { PageBanner } from "@/components/site/page-banner"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useSiteSettings } from "@/components/site/site-settings"
import { addressLines, telHref } from "@/lib/contact"
import type { FaqItem, HeadbannerSlide } from "@/lib/types"

// CONTACT-01 → CONTACT-04 (Feedback v1).

// Trụ sở chính, văn phòng nhận hồ sơ, hotline: Trang quản trị → Cài đặt site → Thông tin công ty (#169).
const mapSrc = (address: string) => `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`

type ContactPageProps = {
  headbannerSlides: HeadbannerSlide[]
  /** <h1> ẩn của trang (đúng headline in trong ảnh Headbanner); sửa ở Trang quản trị → Banner. */
  headbannerTitle: string
  faqs: FaqItem[]
}

export function ContactPage({ headbannerSlides, headbannerTitle, faqs }: ContactPageProps) {
  const { socialLinks, companyInfo } = useSiteSettings()
  const headOffice = companyInfo.headOffice
  return (
    <SitePageShell>
      <PageBanner slides={headbannerSlides} title={headbannerTitle} />

      {/* CONTACT-02 · Câu hỏi thường gặp */}
      <section className="vtn-section-lead">
        <h2 className="section-title">Câu hỏi thường gặp</h2>
        <Container className="mt-[70px]">
          <Accordion type="single" collapsible className="faq-list mx-auto flex max-w-[786px] flex-col">
            {faqs.map((faq, index) => (
              <AccordionItem key={faq.question} value={`item-${index}`} className="faq-item">
                <AccordionTrigger className="faq-trigger">
                  <span className="flex-1 text-center">{faq.question}</span>
                </AccordionTrigger>
                <AccordionContent className="faq-answer">{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Container>
      </section>

      {/* CONTACT-03 · Thông tin liên hệ */}
      <section className="vtn-section">
        <h2 className="section-title">Thông tin liên hệ</h2>
        <Container className="mt-[60px]">
          <div className="contact-box">
            <iframe
              src={mapSrc(headOffice)}
              title={`Bản đồ Trụ sở chính Việt Tinh Nguyên — ${headOffice}`}
              className="contact-map"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="contact-info">
              <h3>Tại TP. HCM</h3>
              <p>
                <strong>Trụ sở chính:</strong>
                <br />
                {headOffice}
              </p>
              <p className="mt-[10px]">
                Thời gian làm việc: từ thứ 2 đến thứ 6 (trừ thứ 7, Chủ nhật và các ngày lễ) | Từ 9:00 - 12:00 sáng đến
                13:30 - 17:30
              </p>
              <small>
                Lưu ý: Khi đến trực tiếp Trụ sở chính vui lòng mặc trang phục lịch sự và gọi trước tư vấn viên hỗ trợ.
              </small>
              <p className="mt-10">
                <strong>Nhận hồ sơ online:</strong>
                <br />
                {addressLines(companyInfo.officeAddress).join(", ")}
              </p>
              <small>
                Lưu ý: Nộp hồ sơ trực tiếp vui lòng đến Trụ sở chính, không nhận hồ sơ trực tiếp tại địa chỉ này.
              </small>
              <p className="mt-10">
                <strong>Hotline:</strong> <a href={telHref(companyInfo.hotline)} className="tap-inline">
                  {companyInfo.hotline}
                </a>{" "}
                (Phòng Đào tạo)
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* CONTACT-04 · Hỗ trợ thêm */}
      <section className="vtn-section">
        <Container className="flex flex-wrap items-center justify-center gap-x-8 gap-y-5 text-center">
          <h2 className="text-[25px] font-bold text-vtn-ink">Bạn cần hỗ trợ thêm</h2>
          <ConsultButton
            consult={{ position: "Hỗ trợ thêm" }}
            className="h-[44px] w-[192px] rounded-[26px] bg-vtn-primary text-[16px] font-black text-white hover:bg-vtn-primary-deep"
          >
            NHẬN TƯ VẤN NGAY
          </ConsultButton>
          <div className="flex items-center gap-[14px]">
            {socialLinks.map((social) => (
              <a
                key={social.id}
                href={social.href}
                target={social.isPlaceholder ? undefined : "_blank"}
                rel={social.isPlaceholder ? undefined : "noopener noreferrer"}
                aria-label={social.label}
                className="contact-social"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={social.icon} alt="" aria-hidden="true" loading="lazy" />
              </a>
            ))}
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
