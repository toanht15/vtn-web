# PRD: VTN Hybrid CMS

Last updated: 2026-06-08

## Problem Statement

Website VTN hiện là một marketing site Next.js với toàn bộ nội dung được hard-code trong `lib/data`. Cách này phù hợp để demo giao diện, nhưng không phù hợp để stakeholder của VTN tự vận hành nội dung thật.

Các vấn đề chính:

- Stakeholder không thể tự thêm hoặc sửa `Course`, `Cohort`, `University`, `BlogPost`, ưu đãi nóng, SEO metadata, hoặc nội dung liên hệ nếu không nhờ developer sửa code.
- Course data hiện đang được dùng ở nhiều bề mặt như homepage, trang danh mục khóa học, blog/ưu đãi và các CTA tư vấn. Khi dữ liệu thật thay đổi thường xuyên, sửa trong code dễ chậm, sai hoặc lệch thông tin bán hàng.
- VTN muốn mỗi course category có một landing page riêng để chạy quảng cáo và push sale.
- Stakeholder muốn tự tạo và customize landing page gần như hoàn toàn, không cần landing page phải đi theo UI/UX hiện tại của site.
- Nếu tự code backend và page builder riêng, dự án sẽ phải tự giải quyết editor, preview, publish, media, SEO, quyền người dùng, form lead, spam protection và vận hành, trong khi mục tiêu v1 là đưa stakeholder vào quy trình tự quản trị nội dung nhanh và ít rủi ro.

## Solution

Triển khai kiến trúc hybrid:

- WordPress là CMS/back office cho content có cấu trúc, landing pages và lead capture.
- Next.js tiếp tục render các trang chính cần UI nhất quán, performance tốt và SEO có kiểm soát.
- WordPress render trực tiếp các landing pages category tại `/dao-tao/{slug}` bằng Elementor hoặc visual builder tương đương.
- Nginx trên VPS phân tuyến cùng domain:
  - Next.js phục vụ `/`, `/khoa-hoc`, `/khoa-hoc/{slug}`, `/blog`, `/blog/{slug}`, `/lien-he`, `/gioi-thieu`.
  - WordPress phục vụ `/dao-tao/{slug}` và admin CMS.
- Course/blog/site data được quản lý trong WordPress và expose qua REST API để Next.js tiêu thụ.
- Lead từ cả Next forms và WordPress landing forms đi vào một lead pipeline tập trung trong WordPress.

Mục tiêu v1 là "CMS nền + 1 landing mẫu": dựng đủ luồng end-to-end từ CMS, API, Next rendering, landing page proxy, lead capture, tracking và preview/publish cho một category trước khi nhân rộng.

## User Stories

1. As a VTN stakeholder, I want to add a new course category, so that the website can represent a new training business line without a code change.
2. As a VTN stakeholder, I want to edit a category label and slug, so that public navigation and SEO URLs match the marketing language VTN wants to use.
3. As a VTN stakeholder, I want each course category to have one landing page at `/dao-tao/{slug}`, so that VTN can run ads to a focused sales page.
4. As a VTN stakeholder, I want to customize a category landing page visually, so that each campaign can have its own sales narrative independent from the current site UI.
5. As a VTN stakeholder, I want landing page forms to keep using the standardized VTN lead pipeline, so that sales does not receive leads in different places.
6. As a VTN marketer, I want to update landing page copy, images and CTA sections without developer help, so that campaigns can move quickly.
7. As a VTN marketer, I want landing pages to capture UTM parameters, so that ad performance can be connected to lead quality.
8. As a VTN marketer, I want GA4 and Meta Pixel conversion events after successful form submission, so that ad platforms can optimize campaigns.
9. As a VTN marketer, I want each category landing page to have editable SEO title, description and social image, so that ads and search snippets look intentional.
10. As a VTN editor, I want to create a course in CMS, so that it can appear on the public site without changing `lib/data`.
11. As a VTN editor, I want to edit a course summary, image, instructor notes, course info and syllabus, so that course detail pages stay accurate.
12. As a VTN editor, I want to assign a course to one category and one university, so that the public course filter behaves like the current site.
13. As a VTN editor, I want to add multiple cohorts to a course, so that upcoming class codes, start dates and schedules can be displayed.
14. As a VTN editor, I want to update a registration deadline, so that homepage countdown and course urgency stay current.
15. As a VTN editor, I want to mark a blog post as a hot offer, so that it appears in the offer surfaces that currently use `hotOffer`.
16. As a VTN editor, I want to preview draft course and blog changes before publish, so that mistakes can be caught before production.
17. As a VTN editor, I want published CMS changes to appear publicly within a few minutes, so that content feels self-service without forcing a developer deploy.
18. As a VTN sales user, I want all leads to include name, phone, email and source page, so that I can contact prospects with context.
19. As a VTN sales user, I want leads to include UTM source, medium, campaign, content and term when available, so that I can attribute lead origin.
20. As a VTN sales user, I want leads stored durably before email or Sheet sync, so that a webhook or integration failure does not lose submissions.
21. As a VTN visitor, I want course pages to load quickly and render consistently, so that I can understand the course and register confidently.
22. As a VTN visitor, I want `/khoa-hoc/{slug}` links for individual courses, so that I can share a specific course page.
23. As a VTN visitor, I want landing page forms to be low-friction, so that registration is not blocked by heavy captcha UX.
24. As a developer, I want a typed content API contract between WordPress and Next.js, so that frontend rendering can evolve safely.
25. As a developer, I want to keep Next.js responsible for structured course/blog surfaces, so that visual quality and SEO remain controlled.
26. As a developer, I want WordPress to render Elementor landing pages directly, so that the project does not need to translate arbitrary page-builder layouts into React.
27. As a developer, I want staging and production environments, so that WordPress plugin updates, Nginx routing and CMS migrations can be tested safely.
28. As a developer, I want a publish webhook to revalidate Next.js cached content, so that CMS updates do not require manual rebuilds.
29. As a developer, I want clear editor guardrails around custom CSS/JS, so that stakeholder flexibility does not break performance, tracking or security.
30. As a site operator, I want documented backup and restore procedures, so that WordPress content, uploads and lead data can be recovered.

## Implementation Decisions

- Use WordPress as the CMS/back office rather than building a custom backend for v1.
- Use a hybrid rendering model:
  - Next.js renders the main marketing site, course catalog, course detail and blog surfaces.
  - WordPress renders visual-builder landing pages directly under `/dao-tao/{slug}`.
- Keep the current course domain model for v1:
  - A `Course` belongs to one `Category`.
  - A `Course` belongs to one `University`.
  - A `Course` has many nested `Cohort` records.
  - `Course` content fields continue to support Markdown-like rich text semantics for instructors, info and syllabus.
- Add a dedicated WordPress plugin, tentatively named `vtn-cms`, to own VTN-specific post types, fields, API responses, lead capture and publish hooks.
- Avoid paid-plugin lock-in where practical. Elementor free is acceptable for visual landing pages; VTN-specific structured fields and lead capture should be handled by custom code instead of requiring paid form/field plugins.
- Use one canonical landing page per course category in v1. A/B variants and multiple campaign pages per category are out of scope.
- Use `/dao-tao/{slug}` for category landing pages. Keep `/khoa-hoc` for the structured course browsing experience and add `/khoa-hoc/{slug}` for SEO-friendly course detail pages.
- Keep landing content mostly independent from structured course data. The dynamic/shared part is the CTA/form/tracking pipeline, not automatic course schedule blocks.
- Disallow arbitrary stakeholder JavaScript on landing pages. Custom CSS should be limited and reviewed when needed.
- Store lead submissions in WordPress/MySQL first, then sync to email and Google Sheet as best-effort side effects.
- Add Cloudflare Turnstile server-side validation to public lead forms.
- Capture tracking context with each lead:
  - `utm_source`
  - `utm_medium`
  - `utm_campaign`
  - `utm_content`
  - `utm_term`
  - `referrer`
  - `landing_path`
  - related course/category when available
  - consent flag
- Add GA4 and Meta Pixel conversion instrumentation after successful lead submission.
- Use draft + preview + publish:
  - Course/blog draft preview is rendered by Next.js with a secret preview token.
  - Landing preview uses WordPress/Elementor preview.
- Use cache/revalidation rather than rebuilding the whole app for every content update. Public updates within a few minutes are acceptable.
- Deploy on VPS with Nginx, Next.js Node service, WordPress/PHP-FPM and MySQL/MariaDB.
- Maintain staging and production environments. Staging must be used for plugin updates, migration rehearsals, route/proxy testing and editor training.

## Public Interfaces

The exact wire format can be refined during implementation, but v1 should expose these stable capabilities:

- CMS content API for:
  - Categories
  - Universities
  - Courses with cohorts
  - Blog categories
  - Blog posts
  - Site-wide company/contact data
- Lead capture API:
  - Accepts visitor contact fields, source metadata, tracking fields and Turnstile token.
  - Returns a success/failure status safe for public forms.
  - Stores the lead before attempting downstream sync.
- Publish webhook:
  - WordPress calls a protected Next.js endpoint when relevant content is published.
  - Next.js revalidates affected course/blog/homepage paths or cache tags.
- Preview access:
  - Next.js can fetch draft CMS content only with a secret token.
  - Public users cannot access unpublished content.

## Testing Decisions

Tests should verify external behavior and integration contracts rather than implementation details.

Primary test seams:

- CMS API contract tests:
  - A published course appears with its category, university and cohorts.
  - A draft course does not appear in public API responses.
  - A hot offer blog post is identifiable for offer surfaces.
- Next rendering tests:
  - Homepage uses CMS course/blog data instead of static arrays.
  - `/khoa-hoc` preserves category, university and cohort browsing behavior.
  - `/khoa-hoc/{slug}` renders a course page with title, schedule, info, syllabus, CTA and SEO metadata.
  - `/blog` and `/blog/{slug}` preserve current blog behavior.
- Proxy/routing tests:
  - `/dao-tao/{slug}` is served by WordPress through Nginx.
  - Existing Next routes are not accidentally captured by WordPress.
  - WordPress assets required by landing pages load correctly under the proxied path.
- Lead tests:
  - Required fields validate.
  - Turnstile failure blocks submission.
  - UTM/referrer/landing path are persisted.
  - DB insert succeeds before email/Sheet sync.
  - Email/Sheet sync failure does not lose the lead or return a false success state.
- Preview/publish tests:
  - Draft preview is accessible only with a valid token.
  - Publish triggers cache revalidation.
  - Public content refreshes within the agreed few-minute window.
- Tracking tests:
  - GA4/Meta conversion events are emitted only after a successful lead submission.
  - Failed submissions do not emit conversion events.
- Operations tests:
  - Backup and restore procedure can recover WordPress DB, uploads and custom plugin state.
  - Staging can test plugin updates before production.

## Out of Scope

- Building a custom backend separate from WordPress for v1.
- Building a custom page builder in Next.js or a custom admin.
- Rendering arbitrary Elementor layouts through Next.js.
- Multiple landing page variants per category or A/B testing.
- Full CRM workflow, lead assignment rules or sales pipeline automation beyond DB storage plus email/Sheet sync.
- Paid-plugin-dependent architecture.
- Free-form stakeholder JavaScript injection.
- Full-site page builder control for every current Next.js page.
- Migrating away from the current visual design of structured Next pages.

## Further Notes

- The recommended delivery order is vertical and demoable: prove one category end-to-end before migrating all categories and posts.
- WordPress is chosen because the stakeholder requirement is visual landing page customization, not because it is the best structured data CMS in isolation.
- Next.js remains valuable because VTN still needs controlled, fast, consistent course/blog surfaces and SEO-friendly course pages.
- The biggest implementation risk is route/caching complexity around same-domain WordPress and Next.js. This is why staging, Nginx route tests and cache/publish tests are first-class acceptance criteria.
- The second biggest risk is content governance. Editor roles, no arbitrary JS, and clear page ownership rules should be documented before VTN starts building real ad pages.

## References

- Next.js rewrites can target external URLs: https://nextjs.org/docs/app/api-reference/config/next-config-js/rewrites
- Next.js App Router caching and revalidation: https://nextjs.org/docs/app/getting-started/caching-and-revalidating
- WordPress REST API support for custom content types: https://developer.wordpress.org/rest-api/extending-the-rest-api/adding-rest-api-support-for-custom-content-types/
- WordPress REST API custom endpoints: https://developer.wordpress.org/rest-api/extending-the-rest-api/adding-custom-endpoints/
- NGINX reverse proxy behavior: https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/
- Cloudflare Turnstile server-side validation: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
- Elementor landing page builder documentation: https://elementor.com/help/how-to-create-a-landing-page-with-elementor/
