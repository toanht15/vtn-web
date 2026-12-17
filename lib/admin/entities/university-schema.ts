import { z } from "zod"

import { UNIVERSITY_ENTITY, type UniversityValues } from "@/lib/db/catalog-entities"

import { draftText, multilineText, requiredText, slugText } from "./fields"

// Trường (University, bảng `universities`) — phần dùng được ở client. Đọc/ghi DB: ./university.ts.

export const UNIVERSITY_TYPE = UNIVERSITY_ENTITY

export type UniversityData = UniversityValues

export const EMPTY_UNIVERSITY: UniversityData = { slug: "", fullName: "", shortName: "" }

export const universityDraftSchema = z.object({
  slug: draftText(80),
  fullName: draftText(200),
  shortName: draftText(120),
})

export const universityPublishSchema = z.object({
  slug: slugText(),
  fullName: requiredText(200, "Nhập tên đầy đủ của trường."),
  shortName: multilineText({ maxLines: 3, maxLineLength: 30 }).refine((value) => value.length > 0, "Nhập tên ngắn."),
}) satisfies z.ZodType<UniversityData>

export const UNIVERSITY_FIELDS: Record<keyof UniversityData, string> = {
  fullName: "Tên đầy đủ",
  shortName: "Tên ngắn",
  slug: "Đường dẫn",
}
