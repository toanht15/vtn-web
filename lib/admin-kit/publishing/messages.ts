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
    restored: "Đã khôi phục thành nháp. Bấm Xuất bản thì khách mới thấy.",
    restoredSynced: "Đã khôi phục. Bản này khớp với bản trên site.",
  },
  buttons: { preview: "Xem trước", save: "Lưu nháp", publish: "Xuất bản", saving: "Đang lưu…", publishing: "Đang xuất bản…" },
  preview: {
    askTitle: "Lưu nháp trước khi xem trước?",
    askBody: "Xem trước hiện bản nháp đã lưu. Những gì vừa sửa mà chưa lưu sẽ chưa có trong bản xem trước.",
    cancel: "Huỷ",
    saveAndPreview: "Lưu nháp rồi xem trước",
  },
  history: {
    caption: "Các lần Xuất bản, mới nhất trước",
    columns: { by: "Người", at: "Lúc", changed: "Đã đổi" },
    empty: "Chưa có lần Xuất bản nào từ Trang quản trị. Mỗi lần Xuất bản sẽ thành một dòng ở đây, khôi phục được.",
    unknownUser: "Không rõ",
    live: "Đang trên site",
    restore: "Khôi phục",
    restoring: "Đang khôi phục…",
    note: "Khôi phục tạo nháp từ bản đó, không đổi site. Bấm Xuất bản thì khách mới thấy.",
    dialogTitle: "Khôi phục bản này?",
    dialogBody: (by: string, at: string) =>
      `Form được thay bằng bản ${by} xuất bản lúc ${at} và lưu thành nháp. Khách chưa thấy cho tới khi bạn bấm Xuất bản.`,
    dialogDirty: "Những gì đang sửa mà chưa lưu sẽ mất.",
    cancel: "Huỷ",
    confirm: "Khôi phục",
    notFound: "Không tìm thấy bản này nữa. Tải lại trang để xem Lịch sử mới nhất.",
  },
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
  deleted: {
    title: "Mục này đã bị xoá",
    body: "Mục đã bị xoá trong lúc bạn đang sửa nên không lưu được nữa. Những gì bạn gõ vẫn còn trên trang này: chép ra nếu cần dùng lại.",
    leave: "Về danh sách",
    stay: "Ở lại để chép",
  },
  signedOut: {
    title: "Phiên đăng nhập đã hết",
    body: "Chưa lưu được, nhưng những gì bạn đang sửa vẫn còn trên trang này. Đăng nhập lại ở tab mới rồi quay về đây bấm lại.",
    signIn: "Đăng nhập ở tab mới",
    stay: "Đóng",
  },
  errors: {
    formHasErrors: "Còn trường chưa đúng — xem chữ đỏ dưới từng ô.",
    network: "Không lưu được. Kiểm tra kết nối mạng rồi thử lại.",
  },
} as const
