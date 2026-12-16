// Lỗi Postgres (qua Drizzle, có thể bọc trong `cause`) → mã + tên ràng buộc, để đổi thành lỗi theo trường.

export type PgErrorInfo = { code: string; constraint: string | undefined }

export function pgError(error: unknown): PgErrorInfo | null {
  for (let e: unknown = error; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    const { code, constraint_name: constraint } = e as { code?: unknown; constraint_name?: unknown }
    if (typeof code === "string" && /^[0-9A-Z]{5}$/.test(code)) {
      return { code, constraint: typeof constraint === "string" ? constraint : undefined }
    }
  }
  return null
}

/** Bảng ràng buộc → lỗi theo trường. Ràng buộc không có trong bảng → null (lỗi thật, ném tiếp). */
export function constraintErrors(table: Record<string, Record<string, string>>) {
  return (error: unknown) => {
    const info = pgError(error)
    return (info?.constraint && table[info.constraint]) || null
  }
}
