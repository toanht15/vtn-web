// Outbox: việc nền chạy SAU khi dữ liệu đã ghi vào DB, có thử lại (ADR-0010, plan §3 "Worker nền").
// File này là luật thuần (backoff, một lượt xử lý); lưu trữ trên Postgres ở lib/db/outbox.ts, vòng lặp
// của tiến trình worker ở lib/outbox-worker.ts. Không biết gì về Lead: mỗi `topic` một handler —
// "lead.sheet" (lib/lead-sheet.ts, #157), "lead.email" (lib/admin/lead-email.ts, #170).

/** Một việc worker đã nhận (đang giữ khoá). `attempts` đã tính cả lần đang chạy. */
export type OutboxJob = { id: string; topic: string; payload: unknown; attempts: number }

/**
 * Việc mới: `dedupeKey` duy nhất trên toàn bảng → ghi lại cùng một việc không tạo dòng thứ hai.
 * `runAt`: sớm nhất lúc nào được chạy (mặc định: ngay, theo đồng hồ DB).
 */
export type OutboxMessage = { topic: string; payload: unknown; dedupeKey: string; runAt?: Date }

/**
 * Chạy một việc. Trả về bình thường = xong (kể cả khi không còn gì để làm, vd Lead đã bị xoá).
 * Ném lỗi = thử lại sau. Thông điệp lỗi được lưu vào `outbox.last_error` và in ra log, nên KHÔNG
 * được chứa dữ liệu khách (họ tên, SĐT…).
 */
export type OutboxHandler = (payload: unknown, job: OutboxJob) => Promise<void>

export type OutboxStore = {
  /** Nhận tối đa `limit` việc đến hạn thuộc `topics`, khoá chúng tới `lockedUntil`, tăng `attempts`. */
  claim: (input: { topics: string[]; limit: number; now: Date; lockedUntil: Date }) => Promise<OutboxJob[]>
  complete: (id: string, now: Date) => Promise<void>
  /** Trả việc về hàng chờ, chạy lại từ `runAt`. */
  retry: (id: string, runAt: Date, error: string) => Promise<void>
  /** Hết số lần thử: dừng hẳn, chờ người xem (docs/ops/outbox.md). */
  bury: (id: string, error: string) => Promise<void>
}

/** Thử tối đa 12 lần: với backoff dưới đây là khoảng 15 giờ từ lần đầu tới lần cuối (qua một đêm). */
export const OUTBOX_MAX_ATTEMPTS = 12
const BASE_DELAY_MS = 30_000
const MAX_DELAY_MS = 6 * 60 * 60_000
/** Worker giữ việc tối đa chừng này; chết giữa chừng thì sau đó worker khác nhận lại. */
export const OUTBOX_LEASE_MS = 5 * 60_000
const MAX_ERROR_LENGTH = 500

/**
 * Chờ bao lâu trước lần thử kế tiếp, sau khi lần thứ `attempts` lỗi: 30 giây, gấp đôi mỗi lần, tối đa
 * 6 giờ. `jitter` ∈ [0, 1) cộng thêm tới 20% để nhiều việc lỗi cùng lúc không thử lại dồn một lúc.
 */
export function retryDelayMs(attempts: number, jitter = 0): number {
  const exponent = Math.max(0, Math.min(attempts - 1, 30))
  const delay = Math.min(BASE_DELAY_MS * 2 ** exponent, MAX_DELAY_MS)
  return Math.round(delay * (1 + 0.2 * jitter))
}

/** Thông điệp lỗi gọn để lưu: chỉ `message`, một dòng, cắt ngắn. */
export function errorMessage(error: unknown): string {
  const text = error instanceof Error ? error.message : String(error)
  return text.replace(/\s+/g, " ").trim().slice(0, MAX_ERROR_LENGTH) || "Lỗi không rõ"
}

export type OutboxBatchResult = { claimed: number; done: number; retried: number; buried: number }

export type OutboxBatchOptions = {
  store: OutboxStore
  handlers: Record<string, OutboxHandler>
  limit?: number
  now?: () => Date
  random?: () => number
  log?: Pick<Console, "warn" | "error">
}

/**
 * Một lượt: nhận các việc đến hạn của những topic có handler, chạy lần lượt từng việc. Việc của topic
 * chưa có handler (vd Sheet chưa cấu hình) không bị nhận, nằm chờ tới khi worker có handler.
 */
export async function runOutboxBatch({
  store,
  handlers,
  limit = 10,
  now = () => new Date(),
  random = Math.random,
  log = console,
}: OutboxBatchOptions): Promise<OutboxBatchResult> {
  const result: OutboxBatchResult = { claimed: 0, done: 0, retried: 0, buried: 0 }
  const topics = Object.keys(handlers)
  if (!topics.length) return result
  const claimedAt = now()
  const jobs = await store.claim({
    topics,
    limit,
    now: claimedAt,
    lockedUntil: new Date(claimedAt.getTime() + OUTBOX_LEASE_MS),
  })
  result.claimed = jobs.length

  for (const job of jobs) {
    try {
      await handlers[job.topic](job.payload, job)
      await store.complete(job.id, now())
      result.done++
    } catch (error) {
      const message = errorMessage(error)
      if (job.attempts >= OUTBOX_MAX_ATTEMPTS) {
        log.error(`[outbox] ${job.topic} ${job.id}: dừng sau ${job.attempts} lần thử — ${message}`)
        await store.bury(job.id, message)
        result.buried++
      } else {
        const runAt = new Date(now().getTime() + retryDelayMs(job.attempts, random()))
        log.warn(`[outbox] ${job.topic} ${job.id}: lần ${job.attempts} lỗi, thử lại lúc ${runAt.toISOString()} — ${message}`)
        await store.retry(job.id, runAt, message)
        result.retried++
      }
    }
  }
  return result
}
