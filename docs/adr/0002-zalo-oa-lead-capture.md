# ADR-0002: Zalo OA làm kênh nhận LeadForm

**Status:** Accepted  
**Date:** 2026-05-31

## Context

Site là brochure site — không có backend, không có database. Nhưng **LeadForm** trên trang `/khoa-hoc` thu thập thông tin thật (CCCD, ngày sinh, v.v.) và cần gửi đến đội sales VTN để tư vấn viên gọi lại. Hai lựa chọn chính: email hoặc Zalo.

VTN đang vận hành qua số Zalo `038.260.2840` (hotline hiển thị trên site). Đội tư vấn đã làm việc hàng ngày trên Zalo — không cần adopt tool mới.

## Decision

Khi học viên submit **LeadForm**, frontend gửi một API call đến Zalo OA webhook của VTN. Không có server-side processing, không lưu database. Tư vấn viên nhận thông báo trực tiếp trên Zalo OA và chủ động gọi lại.

## Trade-offs

Mất: nếu Zalo OA API đổi hoặc gián đoạn, form sẽ im lặng thất bại — học viên không biết. Cần thêm error handling rõ ràng trên UI.

Được: không cần backend/server, zero infrastructure cost, tư vấn viên không cần check email riêng.

## Ghi chú triển khai

Cần VTN cung cấp Zalo OA access token trước khi tích hợp. Lưu token trong environment variable, không commit vào code.
