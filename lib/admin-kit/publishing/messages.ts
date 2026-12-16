// Câu chữ của cơ chế Nháp / Xuất bản (docs/admin-ui.md §5). Chỉ 4 câu trạng thái; đổi câu thì đổi cả tài liệu.

export const PUBLISHING_MESSAGES = {
  status: {
    unsaved: "Có thay đổi chưa lưu",
    draft: (time: string) => `Đã lưu nháp lúc ${time} · khách chưa thấy`,
    published: "Đã xuất bản · khách đang thấy bản này",
    synced: "Khớp với bản trên site",
  },
  toast: {
    saved: "Đã lưu nháp. Khách chưa thấy thay đổi.",
    savedSynced: "Đã lưu. Bản này khớp với bản trên site.",
    published: "Đã xuất bản. Site đã cập nhật.",
  },
  buttons: { preview: "Xem trước", save: "Lưu nháp", publish: "Xuất bản", saving: "Đang lưu…", publishing: "Đang xuất bản…" },
  previewSoon: "Xem trước bản nháp sẽ có ở bước sau.",
  publishDialog: {
    title: "Xuất bản lên site?",
    changed: "Các trường đã đổi so với bản trên site:",
    created: "Mục mới, chưa có trên site:",
    note: "Bản hiện tại được lưu vào Lịch sử, khôi phục được.",
    cancel: "Huỷ",
    confirm: "Xuất bản",
  },
  leaveDialog: {
    title: "Bạn có thay đổi chưa lưu",
    body: "Rời trang bây giờ thì những gì vừa sửa sẽ mất.",
    discard: "Bỏ thay đổi",
    stay: "Ở lại",
    saveAndLeave: "Lưu nháp rồi rời",
  },
  conflict: {
    title: "Đã có bản mới hơn",
    body: (who: string | null, time: string) =>
      `${who ?? "Người khác"} vừa lưu bản mới hơn lúc ${time}. Tải lại để xem; thay đổi của bạn sẽ mất nếu không chép ra.`,
    reload: "Tải lại",
    stay: "Ở lại để chép",
  },
  errors: {
    formHasErrors: "Còn trường chưa đúng — xem chữ đỏ dưới từng ô.",
    network: "Không lưu được. Kiểm tra kết nối mạng rồi thử lại.",
  },
} as const
