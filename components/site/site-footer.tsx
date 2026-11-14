import Link from "next/link"

import { Container } from "@/components/site/container"
import { ConsultButton } from "@/components/site/consult-button"
import { navItems, socialLinks } from "@/lib/site-data"

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <Container>
          <div className="footer-grid">
            <div className="footer-col">
              <h4>Về chúng tôi</h4>
              <p>
                Việt Tinh Nguyên chuyên các khóa ngắn hạn thiết kế phục vụ cho nhu cầu
                của các bạn học viên trên toàn quốc. Học Online vẫn tốt như Offline, có
                Chứng chỉ chuẩn Bộ, hỗ trợ tận tâm suốt khóa học, đảm bảo đầu ra, liên
                tục mở lớp.
              </p>
              <div className="footer-social">
                {socialLinks
                  .filter((social) => social.href)
                  .map((social) => (
                    <a
                      key={social.id}
                      className="social-btn flex items-center justify-center"
                      href={social.href}
                      // Link tạm trỏ nội bộ thì mở ngay tại tab hiện tại; chỉ link
                      // mạng xã hội thật mới mở tab mới.
                      target={social.isPlaceholder ? undefined : "_blank"}
                      rel={social.isPlaceholder ? undefined : "noopener noreferrer"}
                      aria-label={social.label}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={social.icon} alt="" aria-hidden="true" className="block h-6 w-6" />
                    </a>
                  ))}
              </div>
            </div>

            <div className="footer-col">
              <h4>Thông tin</h4>
              {navItems.slice(1).map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="footer-col">
              <h4>Tư vấn hỗ trợ</h4>
              <address>
                Phòng Đào tạo: <strong className="text-white">0382.602.840</strong>
                <br />
                Email: hotro247@vietinhnguyen.com
                <br />
                Địa chỉ: 154/30 Phạm Văn Hai, Phường Tân Sơn Hòa, TP. Hồ Chí Minh
              </address>
            </div>

            <div className="footer-col">
              <h4>Hợp tác tuyển sinh</h4>
              <p>
                Liên hệ: <strong className="text-white">0785.427.056</strong>
                <br />
                Email: doitac.ctv@vietinhnguyen.com
              </p>
              <p className="mt-3">
                Bạn có bất cứ thắc mắc gì cần được tư vấn. Hãy để lại số điện thoại
                của bạn. Chúng tôi sẽ liên hệ ngay để kịp thời hỗ trợ bạn.
              </p>
              <ConsultButton consult={{ position: "Chân trang" }} className="mt-4 h-[50px] rounded-[26px] bg-vtn-secondary px-6 text-[18px] font-black text-vtn-ink hover:bg-vtn-secondary-deep">
                NHẬN TƯ VẤN NGAY
              </ConsultButton>
            </div>
          </div>
        </Container>
      </div>

      <div className="footer-bottom">
        <Container>
          <div className="footer-bottom-inner">
            <div className="footer-brand">
              <div className="footer-logo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/footer/logo-home10-footer.svg" alt="" aria-hidden="true" className="block h-6 w-6" />
              </div>
              <div>
                Công ty TNHH Giáo dục Việt Tinh Nguyên
                <br />
                Trụ sở chính: 115/41/64 Lê Văn Sỹ,
                <br />
                Phường Phú Nhuận, Thành phố Hồ Chí Minh
                <br />
                Tên thương hiệu: Việt Tinh Nguyên
              </div>
            </div>
            <div>
              <p className="footer-note">
                Thông tin khóa học được cập nhật thường xuyên theo lịch khai giảng và
                kế hoạch tuyển sinh. Đội ngũ tư vấn luôn sẵn sàng hỗ trợ học viên hoàn
                thiện hồ sơ, lựa chọn khóa học phù hợp và theo dõi tiến độ chứng chỉ.
              </p>
              <div className="footer-legal">
                <Link href="/chinh-sach-bao-mat">Chính sách bảo mật</Link>
                <Link href="/dieu-khoan-su-dung">Điều khoản sử dụng</Link>
                <span>© 2026 Việt Tinh Nguyên</span>
              </div>
            </div>
          </div>
        </Container>
      </div>
    </footer>
  )
}
