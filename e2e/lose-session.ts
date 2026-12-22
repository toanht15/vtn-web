import type { BrowserContext } from "@playwright/test"
import { eq } from "drizzle-orm"

import { createDb, databaseUrlFromEnv } from "@/lib/db/client"
import * as s from "@/lib/db/schema"

import { expect } from "./fixtures"

// Hai cách mất phiên đăng nhập khi đang mở một màn admin (#248, #249).

const SESSION_COOKIE = "better-auth.session_token"

/** Phiên của ĐÚNG cửa sổ này hết hạn trong DB (test khác dùng chung người dùng, không đụng phiên của họ). */
async function expireSession(context: BrowserContext) {
  const cookie = (await context.cookies()).find((c) => c.name === SESSION_COOKIE)!
  const token = decodeURIComponent(cookie.value).split(".")[0]
  const { db, close } = createDb(databaseUrlFromEnv())
  try {
    const rows = await db.update(s.sessions).set({ expiresAt: new Date(Date.now() - 60_000) }).where(eq(s.sessions.token, token)).returning({ id: s.sessions.id })
    expect(rows).toHaveLength(1)
  } finally {
    await close()
  }
}

export const LOSE_SESSION = [
  { name: "còn cookie, phiên hết hạn", lose: expireSession },
  { name: "không còn cookie", lose: (context: BrowserContext) => context.clearCookies({ name: SESSION_COOKIE }) },
]
