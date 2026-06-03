import Link from "next/link"

import { Container } from "@/components/site/container"
import { ConsultButton } from "@/components/site/consult-button"
import { FacebookIcon, GlobeIcon, StarLogo } from "@/components/site/icons"
import { navItems } from "@/lib/site-data"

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
                <a className="social-btn" href="https://www.facebook.com/vietinhnguyen" target="_blank" rel="noopener noreferrer" aria-label="Facebook Việt Tinh Nguyên">
                  <FacebookIcon className="h-[13px] w-[13px]" strokeWidth={2} />
                </a>
                <a className="social-btn" href="https://www.viettinhnguyen.vn" target="_blank" rel="noopener noreferrer" aria-label="Website Việt Tinh Nguyên">
                  <GlobeIcon className="h-[13px] w-[13px]" strokeWidth={2} />
                </a>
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
              <ConsultButton className="mt-4 rounded-lg bg-vtn-lime px-5 text-[11px] font-black text-vtn-blue-ink hover:bg-[#a9cc00]">
                Nhận tư vấn khóa phù hợp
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
                <StarLogo className="h-[22px] w-[22px] text-white" />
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
              <div className="mt-3 flex gap-4" style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)" }}>
                <Link href="/chinh-sach-bao-mat" className="hover:text-white/75 transition-colors">Chính sách bảo mật</Link>
                <Link href="/dieu-khoan-su-dung" className="hover:text-white/75 transition-colors">Điều khoản sử dụng</Link>
                <span>© 2026 Việt Tinh Nguyên</span>
              </div>
            </div>
          </div>
        </Container>
      </div>
    </footer>
  )
}
