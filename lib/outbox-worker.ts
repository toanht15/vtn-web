import { runOutboxBatch, type OutboxBatchOptions } from "@/lib/outbox"

// Vòng lặp của tiến trình worker nền (lib/db/scripts/worker.ts → `pnpm worker`, service `worker` trong
// compose.yaml). Không có Redis/queue: hỏi bảng `outbox` mỗi `pollMs` (plan §3).

export type OutboxWorkerOptions = OutboxBatchOptions & {
  /** Nghỉ giữa hai lượt khi không còn việc đến hạn. */
  pollMs: number
  /** Dừng êm: lượt đang chạy làm nốt rồi thoát. */
  signal: AbortSignal
  /** Gọi sau mỗi lượt chạy được (không lỗi DB) — healthcheck của compose đọc dấu này. */
  onAlive?: () => void
}

export async function runOutboxWorker(options: OutboxWorkerOptions): Promise<void> {
  const { pollMs, signal, onAlive, limit = 10, log = console } = options
  while (!signal.aborted) {
    let full = false
    try {
      const result = await runOutboxBatch({ ...options, limit, log })
      full = result.claimed >= limit
      onAlive?.()
    } catch (error) {
      // Thường là DB chưa sẵn sàng hoặc mất kết nối: ghi log, lượt sau thử lại.
      log.error("[outbox] Lượt xử lý lỗi:", error)
    }
    // Còn nguyên một mẻ đầy → có thể còn việc đến hạn, chạy tiếp luôn.
    if (!full) await sleep(pollMs, signal)
  }
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal.aborted) return resolve()
    const timer = setTimeout(done, ms)
    signal.addEventListener("abort", done, { once: true })
    function done() {
      clearTimeout(timer)
      signal.removeEventListener("abort", done)
      resolve()
    }
  })
}
