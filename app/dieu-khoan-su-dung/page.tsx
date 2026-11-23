import { LegalPage } from "@/components/site/legal-page"
import { pageMetadata } from "@/lib/seo"
import { termsOfUse } from "@/lib/site-data"

export const metadata = pageMetadata({
  title: termsOfUse.title,
  description: termsOfUse.summary,
  path: `/${termsOfUse.slug}`,
})

export default function Page() {
  return <LegalPage doc={termsOfUse} />
}
