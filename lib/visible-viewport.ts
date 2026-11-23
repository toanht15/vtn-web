// Phần màn hình còn nhìn thấy khi bàn phím ảo bật (feedback Hiệp 23/11).
// Trên điện thoại, bàn phím che phần đáy màn hình nhưng không làm co
// `100vh` / `100dvh` hay vị trí `position: fixed; bottom: …` — nên thanh tìm
// kiếm, danh sách gợi ý và khung chat phải tự đo theo `window.visualViewport`.
// Toạ độ ở đây cùng hệ với getBoundingClientRect (tính từ mép trên màn hình).

export type VisibleViewport = {
  /** window.innerHeight — chiều cao toàn màn hình, không trừ bàn phím. */
  layoutHeight: number
  /** visualViewport.offsetTop — phần nhìn thấy bị trình duyệt cuộn lệch xuống bao nhiêu. */
  visibleTop: number
  /** visualViewport.height — chiều cao phần còn nhìn thấy. */
  visibleHeight: number
}

/** Chiều cao phần đáy màn hình đang bị bàn phím ảo che (0 khi không có bàn phím). */
export function keyboardInset({ layoutHeight, visibleTop, visibleHeight }: VisibleViewport) {
  return Math.max(0, layoutHeight - (visibleTop + visibleHeight))
}

const SUGGEST_GAP = 10
const SUGGEST_MARGIN = 12
const SUGGEST_MIN = 160
/** = max-height 26rem của danh sách gợi ý khi không bị giới hạn. */
const SUGGEST_MAX = 416

type SuggestInput = VisibleViewport & {
  barTop: number
  barBottom: number
  /** Gợi ý mở phía trên thanh (thanh nổi ở đáy) hay phía dưới (thanh trong Headbanner). */
  placement: "above" | "below"
}

/** Chiều cao tối đa của danh sách gợi ý để nằm gọn trong phần màn hình còn thấy. */
export function suggestMaxHeight({ visibleTop, visibleHeight, barTop, barBottom, placement }: SuggestInput) {
  const room =
    placement === "above" ? barTop - visibleTop : visibleTop + visibleHeight - barBottom
  return Math.round(Math.min(SUGGEST_MAX, Math.max(SUGGEST_MIN, room - SUGGEST_GAP - SUGGEST_MARGIN)))
}
