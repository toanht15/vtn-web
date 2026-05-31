# ADR-0001: Two-color brand palette — blue + lime, no red

**Status:** Accepted  
**Date:** 2026-05-31

## Context

Site ban đầu dùng ba màu cho interactive elements: tím/xanh (`vtn-purple`) cho primary, lime (`vtn-lime`) cho secondary CTA, và đỏ (`vtn-red`) cũng làm secondary CTA ("Xem thêm", "Nhận tư vấn ngay"). Kết quả là lime và đỏ cạnh tranh nhau trên cùng trang, không có quy tắc rõ ràng về khi nào dùng màu nào — đây là nguyên nhân chính khiến site trông "lộn xộn, không đồng nhất."

Ngoài ra, màu ban đầu là tím (`#5142f3`) không khớp với màu thương hiệu thật của VTN trên `viettinhnguyen.vn`.

## Decision

Dùng đúng hai màu cho toàn bộ interactive/CTA elements:

- **`#3028a2`** (xanh dương đậm) — primary brand color, dùng cho: header background, primary action buttons, links, badges category
- **`#d4f500`** (lime) — accent/CTA color, dùng cho: nút CTA quan trọng nhất trên mỗi trang ("Nhận tư vấn ngay", "Đăng ký"), highlight ưu đãi

Màu đỏ `#ef493d` bị loại khỏi palette. Không còn màu CTA thứ ba.

## Trade-offs

Mất: không còn màu để signal urgency/danger (countdown, limited offer). Giải pháp: dùng bold typography + lime background thay vì màu đỏ cho urgent messaging.

Được: hierarchy rõ ràng, mỗi màu có một vai trò duy nhất, không còn visual competition.
