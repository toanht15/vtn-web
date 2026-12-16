import { startClientMonitoring } from "@/lib/sentry-client"

// Next chạy file này trên trình duyệt trước khi app tương tác được (#132).
startClientMonitoring()
