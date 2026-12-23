"use client"

import { Fragment, useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDown } from "lucide-react"

import { Container } from "@/components/site/container"
import { ConsultButton } from "@/components/site/consult-button"
import { useSiteSettings } from "@/components/site/site-settings"
import { addressLines, telHref } from "@/lib/contact"
import { cn } from "@/lib/utils"

// FOOTER · Chân trang (Feedback v1). Link khoá học nổi bật mở /khoa-hoc với danh mục chọn sẵn.

const PAGE_LINKS = [
  { label: "Giới thiệu", href: "/gioi-thieu" },
  { label: "Khóa học", href: "/khoa-hoc" },
  { label: "Blog", href: "/blog" },
  { label: "Lớp học thực tế", href: "/lop-hoc-thuc-te" },
  { label: "Liên hệ", href: "/lien-he" },
]

const FEATURED_CATEGORIES = [
  { label: "CDNN Giáo viên", id: "cdnn-giao-vien" },
  { label: "NVSP các cấp", id: "nghiep-vu-su-pham" },
  { label: "Văn thư lưu trữ", id: "van-thu-luu-tru" },
  { label: "Tiếng anh (A1 - B2)", id: "tieng-anh-chung-chi" },
  { label: "Tin học", id: "tin-hoc" },
  { label: "Kế toán", id: "ke-toan" },
]

/**
 * Bấm link "Khoá học nổi bật" (detail = id danh mục). Trang Khoá học nghe sự kiện này vì URL không đủ để biết:
 * khách tự chọn danh mục khác rồi bấm lại đúng link cũ thì ?cat không đổi.
 */
export const FOOTER_CATEGORY_EVENT = "vtn:footer-category"

/** Cột liên hệ: website luôn mở; điện thoại thành mục bấm để mở/thu (mặc định thu). */
function ContactColumn({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="footer-col footer-col-contact" data-open={open ? "true" : undefined}>
      <h2>
        <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          {title}
          <ChevronDown className="footer-col-chevron h-4 w-4" aria-hidden="true" />
        </button>
      </h2>
      <div className="footer-col-body">{children}</div>
    </div>
  )
}

export function SiteFooter() {
  // Đang ở /khoa-hoc: trang tự cuộn tới dãy danh mục, Next không cuộn về đầu trang nữa.
  const onCoursesPage = usePathname() === "/khoa-hoc"
  const [legalOpen, setLegalOpen] = useState(false)
  // Điện thoại, email, địa chỉ, pháp nhân: Trang quản trị → Cài đặt site → Thông tin công ty (#169, #198).
  const { socialLinks, companyInfo: info } = useSiteSettings()

  return (
    <footer className="site-footer">
      <div className="footer-top">
        <Container>
          <div className="footer-grid">
            <div className="footer-col">
              <h2>Về chúng tôi</h2>
              <nav className="footer-links" aria-label="Trang">
                {PAGE_LINKS.map((item) => (
                  <Link key={item.href} href={item.href}>
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="footer-social">
                {socialLinks
                  .filter((social) => social.href)
                  .map((social) => (
                    <a
                      key={social.id}
                      href={social.href}
                      // Link tạm trỏ nội bộ thì mở ngay tại tab hiện tại; chỉ link
                      // mạng xã hội thật mới mở tab mới (chờ VTN gửi link — #97).
                      target={social.isPlaceholder ? undefined : "_blank"}
                      rel={social.isPlaceholder ? undefined : "noopener noreferrer"}
                      aria-label={social.label}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={social.icon} alt="" aria-hidden="true" loading="lazy" />
                    </a>
                  ))}
              </div>
            </div>

            <div className="footer-col">
              <h2>Khoá học nổi bật</h2>
              <nav className="footer-links" aria-label="Khoá học nổi bật">
                {FEATURED_CATEGORIES.map((item) => (
                  <Link
                    key={item.id}
                    href={`/khoa-hoc?cat=${item.id}`}
                    scroll={!onCoursesPage}
                    onNavigate={() => window.dispatchEvent(new CustomEvent(FOOTER_CATEGORY_EVENT, { detail: item.id }))}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            <ContactColumn title="Tư vấn hỗ trợ">
              <a href={telHref(info.hotline)}>Phòng Đào tạo: {info.hotline}</a>
              <a href={`mailto:${info.email}`}>Email: {info.email}</a>
              <p>
                Địa chỉ:{" "}
                {addressLines(info.officeAddress).map((line, index) => (
                  <Fragment key={index}>
                    {index > 0 ? <br /> : null}
                    {line}
                  </Fragment>
                ))}
              </p>
            </ContactColumn>

            <div className="footer-partner">
              <ContactColumn title="Hợp tác tuyển sinh">
                <a href={telHref(info.partnerPhone)}>Liên hệ: {info.partnerPhone}</a>
                <a href={`mailto:${info.partnerEmail}`}>Email: {info.partnerEmail}</a>
              </ContactColumn>
              <div className="footer-cta-box">
                <p className="footer-help">
                  Bạn có bất cứ thắc mắc gì và cần được tư vấn. Hãy để lại số điện thoại của bạn. Chúng tôi sẽ liên hệ với
                  bạn ngay để kịp thời hỗ trợ bạn.
                </p>
                <ConsultButton consult={{ position: "Chân trang" }} className="footer-cta">
                  NHẬN TƯ VẤN NGAY
                </ConsultButton>
              </div>
            </div>
          </div>
        </Container>
      </div>

      <div className="footer-bottom">
        <Container>
          <div className="footer-bottom-inner">
            <div className="footer-company">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/footer/logo-home10-footer.svg" alt={info.brandName} className="footer-logo" loading="lazy" />
              <div>
                <p>
                  {info.legalName}
                  <br />
                  <span className="footer-legal-x" data-open={legalOpen ? "true" : undefined}>
                    Mã số thuế: {info.taxCode}
                    <br />
                    Trụ sở chính: {info.headOffice}
                    <br />
                    Tên thương hiệu: {info.brandName}
                    <br />
                  </span>
                  © Copyright {info.brandName} 2026
                </p>
                {/* Điện thoại: phần "Thông tin doanh nghiệp" bấm để mở; website luôn hiện ở cột phải. */}
                <button
                  type="button"
                  className="footer-legal-toggle"
                  aria-expanded={legalOpen}
                  aria-controls="footer-legal-more"
                  onClick={() => setLegalOpen((value) => !value)}
                >
                  Thông tin doanh nghiệp
                  <ChevronDown className={cn("h-4 w-4 transition-transform", legalOpen && "rotate-180")} aria-hidden="true" />
                </button>
                <div className="footer-legal">
                  <Link href="/chinh-sach-bao-mat">Chính sách bảo mật</Link>
                  <Link href="/dieu-khoan-su-dung">Điều khoản sử dụng</Link>
                </div>
              </div>
            </div>
            <div id="footer-legal-more" data-open={legalOpen ? "true" : undefined} className="footer-legal-more">
              <p>
                Đơn vị tư vấn tuyển sinh và hỗ trợ hồ sơ, kết nối học viên toàn quốc với các chương trình bồi dưỡng nghiệp
                vụ ngắn hạn do Trường Đại học, Học viện và Viện đối tác tổ chức:
                <br />- Ngạch công chức và Quản lý nhà nước
                <br />- Nghiệp vụ sư phạm và Chức danh nghề nghiệp
                <br />- Văn thư – Lưu trữ, Kế toán, Tâm lý, Kỹ năng và Đào tạo nghề
              </p>
              <p>Chứng chỉ do Trường/Viện đối tác cấp theo đúng quy định.</p>
            </div>
          </div>
        </Container>
      </div>
    </footer>
  )
}
