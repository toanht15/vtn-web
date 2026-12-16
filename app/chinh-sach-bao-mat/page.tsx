import type { Metadata } from "next"

import { LegalPage } from "@/components/site/legal-page"
import { getLegalDocument } from "@/lib/content"
import { pageMetadata } from "@/lib/seo"

export async function generateMetadata(): Promise<Metadata> {
  const doc = await getLegalDocument("privacy")
  return pageMetadata({ title: doc.title, description: doc.summary, path: `/${doc.slug}` })
}

export default async function Page() {
  return <LegalPage doc={await getLegalDocument("privacy")} />
}
