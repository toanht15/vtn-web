import { LegalPage } from "@/components/site/legal-page"
import { pageMetadata } from "@/lib/seo"
import { privacyPolicy } from "@/lib/site-data"

export const metadata = pageMetadata({
  title: privacyPolicy.title,
  description: privacyPolicy.summary,
  path: `/${privacyPolicy.slug}`,
})

export default function Page() {
  return <LegalPage doc={privacyPolicy} />
}
