// Khoá dùng để test trạng thái Ngừng tuyển (CONTEXT.md → Ngừng tuyển). Seed (lib/data) không có trạng thái,
// nên e2e/global-setup.ts tự chuyển khoá này sang Ngừng tuyển trước khi chạy test và trả lại sau đó.
// Chọn một khoá KHÔNG phải khoá đại diện (DB cấm khoá đại diện ngừng tuyển) và không test nào khác dùng.
export const STOPPED_COURSE_SLUG = "van-thu-luu-tru-nang-cao"
