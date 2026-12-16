import type { Page } from "@playwright/test"

/** WCAG 2.2 SC 2.5.8 Target Size (Minimum): vùng chạm ≥ 24×24px CSS. */
export const MIN_TARGET = 24

export type SmallTarget = { element: string; width: number; height: number; inline: boolean }

/**
 * Các phần tử bấm được đang hiện trên trang có vùng chạm nhỏ hơn 24×24px.
 * Phần tử có khung nhỏ vẫn đạt nếu vùng bấm thật (padding, pseudo-element…) phủ kín ô 24×24 đặt giữa nó —
 * kiểm bằng elementFromPoint nên tính cả trường hợp bị phần tử khác che hay bị overflow cắt.
 */
export async function smallTargets(page: Page, scope = "body"): Promise<SmallTarget[]> {
  // Tắt chuyển động: nếu không, phần tử đang trượt vào (Ô tìm kiếm dính, chấm đang đổi bề rộng) bị đo giữa chừng.
  await page.addStyleTag({ content: "*, *::before, *::after { animation: none !important; transition: none !important; }" })
  return page.evaluate(([min, scope]) => {
    const selector =
      'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="tab"], [role="option"], [role="menuitem"], [role="checkbox"], [role="radio"], [role="slider"]'
    const found: { element: string; width: number; height: number; inline: boolean }[] = []
    const startX = window.scrollX
    const startY = window.scrollY

    for (const el of document.querySelector(scope)!.querySelectorAll<HTMLElement>(selector)) {
      if (el.closest("[inert], [aria-hidden='true']")) continue
      if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue
      // Ô honeypot và chữ chỉ dành cho trình đọc màn hình: không nhìn thấy nên không ai chạm.
      if (el.tabIndex < 0 && el.getBoundingClientRect().right <= 0) continue
      const before = el.getBoundingClientRect()
      if (before.width <= 1 || before.height <= 1) continue
      if (before.width >= min && before.height >= min) continue

      const half = min / 2 - 1 // lùi 1px ở mép để làm tròn nửa pixel không gây báo sai
      const covered = () => {
        const rect = el.getBoundingClientRect()
        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height / 2
        return [-half, 0, half].every((dx) =>
          [-half, 0, half].every((dy) => {
            const hit = document.elementFromPoint(cx + dx, cy + dy)
            return !!hit && el.contains(hit)
          }),
        )
      }
      // Đo tại chỗ trước (phần tử dính mép màn hình); chưa đạt thì cuộn vào giữa rồi đo lại
      // (đang nằm ngoài khung nhìn hoặc dưới Ô tìm kiếm dính đáy).
      if (covered()) continue
      el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" })
      if (covered()) continue
      const rect = el.getBoundingClientRect()
      // Cuộn rồi vẫn nằm ngoài khung nhìn (thanh cố định đang trượt khuất): không ai chạm được.
      if (rect.top >= innerHeight || rect.bottom <= 0 || rect.left >= innerWidth || rect.right <= 0) continue


      const style = getComputedStyle(el)
      // Ngoại lệ "Inline" của 2.5.8: liên kết nằm giữa một câu chữ.
      const inline =
        style.display === "inline" &&
        [...(el.parentElement?.childNodes ?? [])].some((node) => node.nodeType === 3 && node.textContent!.trim().length > 1)
      const name = (el.getAttribute("aria-label") || el.textContent || el.getAttribute("type") || "").trim().slice(0, 40)
      found.push({
        element: `${el.tagName.toLowerCase()}.${String(el.className).split(" ").slice(0, 3).join(".")} "${name}"`,
        width: Math.round(rect.width * 10) / 10,
        height: Math.round(rect.height * 10) / 10,
        inline,
      })
    }
    window.scrollTo({ left: startX, top: startY, behavior: "instant" })
    return found
  }, [MIN_TARGET, scope] as const)
}
