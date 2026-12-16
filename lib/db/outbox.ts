import { eq, sql } from "drizzle-orm"

import type { OutboxJob, OutboxMessage, OutboxStore } from "@/lib/outbox"

import type { Db } from "./client"
import { outbox } from "./schema"

// `OutboxStore` trên bảng `outbox` (lib/outbox.ts). Dùng chung cho mọi loại việc nền.

/** Db hoặc transaction của nó — ghi việc nền CÙNG transaction với dữ liệu sinh ra việc đó. */
type Executor = Pick<Db, "insert">

/** Thêm việc vào hàng chờ. Trùng `dedupeKey` thì bỏ qua (không lỗi, không tạo dòng thứ hai). */
export async function enqueueOutbox(executor: Executor, message: OutboxMessage): Promise<void> {
  await executor
    .insert(outbox)
    .values({ topic: message.topic, payload: message.payload, dedupeKey: message.dedupeKey, runAt: message.runAt })
    .onConflictDoNothing({ target: outbox.dedupeKey })
}

export function createOutboxStore(db: Db): OutboxStore {
  return {
    async claim({ topics, limit, now, lockedUntil }) {
      // FOR UPDATE SKIP LOCKED: nhiều worker chạy song song không nhận trùng một việc. Việc đang bị giữ
      // (locked_until còn hạn) bị bỏ qua; quá hạn nghĩa là worker trước đã chết → nhận lại.
      const rows = await db.execute<{ id: string; topic: string; payload: unknown; attempts: number }>(sql`
        UPDATE ${outbox}
        SET attempts = attempts + 1, locked_until = ${lockedUntil.toISOString()}::timestamptz
        WHERE id IN (
          SELECT id FROM ${outbox}
          WHERE status = 'pending'
            AND run_at <= ${now.toISOString()}::timestamptz
            AND topic IN (${sql.join(
              topics.map((topic) => sql`${topic}`),
              sql`, `,
            )})
            AND (locked_until IS NULL OR locked_until <= ${now.toISOString()}::timestamptz)
          ORDER BY run_at
          LIMIT ${limit}
          FOR UPDATE SKIP LOCKED
        )
        RETURNING id, topic, payload, attempts
      `)
      return [...rows].map((row): OutboxJob => ({ id: row.id, topic: row.topic, payload: row.payload, attempts: row.attempts }))
    },
    async complete(id, now) {
      await db.update(outbox).set({ status: "done", doneAt: now, lockedUntil: null, lastError: null }).where(eq(outbox.id, id))
    },
    async retry(id, runAt, error) {
      await db.update(outbox).set({ runAt, lockedUntil: null, lastError: error }).where(eq(outbox.id, id))
    },
    async bury(id, error) {
      await db.update(outbox).set({ status: "dead", lockedUntil: null, lastError: error }).where(eq(outbox.id, id))
    },
  }
}
