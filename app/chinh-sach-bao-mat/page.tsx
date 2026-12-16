import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { LegalPage } from "@/components/site/legal-page"
import { getLegalDocument } from "@/lib/content"
import { pageMetadata } from "@/lib/seo"

const SLUG = "chinh-sach-bao-mat"

export async function generateMetadata(): Promise<Metadata> {
  const doc = await getLegalDocument(SLUG)
  if (!doc) return {}
  return pageMetadata({ title: doc.title, description: doc.summary, path: `/${doc.slug}` })
}

export default async function Page() {
  const doc = await getLegalDocument(SLUG)
  if (!doc) notFound()
  return <LegalPage doc={doc} />
}
