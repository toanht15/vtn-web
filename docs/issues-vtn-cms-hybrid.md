# Issue Breakdown: VTN Hybrid CMS

Last updated: 2026-06-08

This document breaks the hybrid CMS plan into independently grabbable tracer-bullet issues. Each issue should deliver a narrow but complete vertical slice that can be demonstrated or verified on its own.

Issue type:

- AFK: can be implemented by an agent/developer without additional stakeholder interaction.
- HITL: requires human review, environment access, stakeholder validation or an architectural choice during delivery.

## Proposed Breakdown

1. Establish WordPress CMS foundation
   - Type: AFK
   - Blocked by: None
   - User stories covered: 1, 2, 10, 11, 12, 13, 14, 15, 24, 27

2. Expose structured VTN content API
   - Type: AFK
   - Blocked by: Issue 1
   - User stories covered: 10, 11, 12, 13, 14, 15, 24

3. Replace static Next data with CMS data
   - Type: AFK
   - Blocked by: Issue 2
   - User stories covered: 10, 11, 13, 14, 15, 21, 24

4. Add `/khoa-hoc/{slug}` course detail pages
   - Type: AFK
   - Blocked by: Issue 3
   - User stories covered: 11, 13, 14, 21, 22, 25

5. Proxy WordPress landing pages at `/dao-tao/{slug}`
   - Type: HITL
   - Blocked by: Issue 1
   - User stories covered: 3, 4, 6, 9, 26, 27

6. Build centralized lead capture
   - Type: AFK
   - Blocked by: Issue 1
   - User stories covered: 5, 7, 18, 19, 20, 23

7. Add preview, publish and revalidation workflow
   - Type: AFK
   - Blocked by: Issue 2, Issue 3
   - User stories covered: 16, 17, 28

8. Add tracking and conversion instrumentation
   - Type: AFK
   - Blocked by: Issue 6
   - User stories covered: 7, 8, 19

9. Document operations, backup and editor guardrails
   - Type: HITL
   - Blocked by: Issue 5, Issue 6, Issue 7
   - User stories covered: 27, 29, 30

## Issue 1: Establish WordPress CMS foundation

## What to build

Create the WordPress CMS foundation for VTN content management. A developer or stakeholder should be able to log into WordPress and manage the core VTN content entities that currently live in static project data: categories, universities, courses with cohorts, blog categories and blog posts.

This slice should prove that WordPress can act as the source of truth without changing the public Next.js site yet.

## Acceptance criteria

- [ ] A VTN-specific WordPress plugin owns custom post types, taxonomies or admin models for `Course`, `Category`, `University`, `Cohort`, `BlogCategory` and `BlogPost`.
- [ ] A course can be assigned to exactly one category and one university.
- [ ] A course can store multiple cohorts with code, start date and schedule.
- [ ] Course fields cover title, slug, summary, image, registration deadline, instructors, info and syllabus.
- [ ] Blog post fields cover slug, title, category, excerpt, published date, image, body and `hotOffer`.
- [ ] SEO fields are available for course, blog and category landing content.
- [ ] WordPress roles are configured so editors can manage content without arbitrary plugin/theme administration.
- [ ] A seed/migration path exists for importing the current static VTN content into WordPress.

## Blocked by

None - can start immediately.

## Issue 2: Expose structured VTN content API

## What to build

Expose a public read API from WordPress that provides the structured VTN content needed by Next.js. The API should return clean, frontend-friendly data rather than leaking raw WordPress internals into the Next.js app.

This slice should make CMS content fetchable and contract-testable even before the frontend switches to it.

## Acceptance criteria

- [ ] Public API endpoints return published categories, universities, courses with cohorts, blog categories, blog posts and site contact data.
- [ ] Draft or private content is excluded from public API responses.
- [ ] API responses use stable slug-based identifiers suitable for routing.
- [ ] Course API output preserves the current domain model expected by the site.
- [ ] Blog API output identifies hot offers for homepage and blog offer surfaces.
- [ ] API output includes SEO metadata where relevant.
- [ ] Contract tests or fixtures verify representative course, blog and hot offer responses.

## Blocked by

- Issue 1: Establish WordPress CMS foundation

## Issue 3: Replace static Next data with CMS data

## What to build

Switch the existing Next.js public pages from static `lib/data` arrays to the WordPress content API while preserving current public behavior. Homepage, course catalog, blog list and blog detail should render from CMS data with the same visible behavior visitors already see.

This slice should make the CMS valuable immediately without introducing the new course detail route yet.

## Acceptance criteria

- [ ] Homepage course countdown uses CMS course registration deadlines.
- [ ] Homepage news and hot offer sections use CMS blog posts and `hotOffer`.
- [ ] `/khoa-hoc` uses CMS categories, universities, courses and cohorts for its current filtering UI.
- [ ] `/blog` and `/blog/{slug}` use CMS blog categories and posts.
- [ ] Existing not-found behavior still works for missing blog slugs.
- [ ] The app has a typed content access layer so page components do not depend on raw WordPress response shapes.
- [ ] Fallback or error behavior is defined for CMS fetch failures.
- [ ] Build/lint checks pass after static data is no longer the public source of truth.

## Blocked by

- Issue 2: Expose structured VTN content API

## Issue 4: Add `/khoa-hoc/{slug}` course detail pages

## What to build

Add SEO-friendly course detail pages rendered by Next.js at `/khoa-hoc/{slug}`. Each page should present one course with its cohorts, course information, syllabus, contact details and registration CTA using the controlled VTN site UI.

This slice gives VTN shareable and indexable course-specific pages while keeping category landing pages separate at `/dao-tao/{slug}`.

## Acceptance criteria

- [ ] `/khoa-hoc/{slug}` renders a published course from CMS data.
- [ ] Missing or unpublished course slugs return the site not-found page.
- [ ] The page displays course title, summary, image, instructors, info, syllabus, registration deadline and cohorts.
- [ ] The page includes standardized consult/register CTA behavior.
- [ ] Metadata uses CMS SEO fields with safe fallbacks.
- [ ] Related course navigation is based on CMS category data.
- [ ] Tests verify a successful course page and a missing slug.

## Blocked by

- Issue 3: Replace static Next data with CMS data

## Issue 5: Proxy WordPress landing pages at `/dao-tao/{slug}`

## What to build

Serve WordPress-rendered category landing pages under the main domain at `/dao-tao/{slug}`. VTN editors should be able to build one visual landing page per category in WordPress/Elementor while visitors experience the page on the same domain as the main Next.js site.

This is HITL because it touches deployment, DNS/Nginx routing, WordPress permalink behavior and stakeholder validation of the first landing page.

## Acceptance criteria

- [ ] `/dao-tao/{slug}` routes are served by WordPress through Nginx on staging.
- [ ] Existing Next.js routes such as `/`, `/khoa-hoc`, `/blog`, `/lien-he` and `/gioi-thieu` continue to be served by Next.js.
- [ ] WordPress assets required by Elementor landing pages load correctly under the proxied route.
- [ ] Each course category can be linked to exactly one canonical landing page.
- [ ] A first category landing page is created and reviewed on staging.
- [ ] SEO title, description and social image can be edited for the landing page.
- [ ] The route strategy is documented before production rollout.

## Blocked by

- Issue 1: Establish WordPress CMS foundation

## Issue 6: Build centralized lead capture

## What to build

Create one lead pipeline for all VTN public forms. Next.js forms and WordPress landing page forms should submit to the same WordPress-owned endpoint, which validates the request, stores the lead durably and then syncs to downstream notification destinations.

This slice should make lead capture reliable before ad tracking and conversion optimization are layered on top.

## Acceptance criteria

- [ ] A public lead endpoint accepts standardized contact fields and source metadata.
- [ ] Leads are stored in a WordPress-owned database table before any downstream sync.
- [ ] Lead records include name, phone, email, selected course/category when available, landing path, referrer, UTM fields, consent flag and timestamp.
- [ ] Cloudflare Turnstile is validated server-side before storing public submissions.
- [ ] Invalid or spam submissions return safe validation errors.
- [ ] Email and Google Sheet sync run after durable storage.
- [ ] Downstream sync failure does not delete or lose the stored lead.
- [ ] Next.js and WordPress landing forms can both submit successfully to the same endpoint.

## Blocked by

- Issue 1: Establish WordPress CMS foundation

## Issue 7: Add preview, publish and revalidation workflow

## What to build

Implement a content workflow where editors can preview drafts and publish changes without asking a developer to deploy the Next.js app. Course/blog content should be previewable in Next.js, and published changes should refresh public pages within a few minutes.

This slice should make the CMS feel self-service while preserving cache performance.

## Acceptance criteria

- [ ] Editors can preview draft course and blog content in Next.js using a protected preview mechanism.
- [ ] Public users cannot access unpublished draft content.
- [ ] WordPress publish/update events call a protected Next.js revalidation endpoint.
- [ ] Revalidation covers affected homepage, course, course detail, blog and blog detail surfaces.
- [ ] Public content updates are visible within the agreed few-minute window.
- [ ] Failed revalidation attempts are observable enough for dev/team maintenance.
- [ ] Tests cover valid preview access, invalid preview access and publish-triggered refresh behavior.

## Blocked by

- Issue 2: Expose structured VTN content API
- Issue 3: Replace static Next data with CMS data

## Issue 8: Add tracking and conversion instrumentation

## What to build

Add marketing tracking to the standardized VTN lead flow. Landing pages and Next.js forms should preserve UTM/source context and fire conversion events only after successful lead capture.

This slice should let VTN evaluate advertising performance without fragmenting lead data.

## Acceptance criteria

- [ ] GA4 and Meta Pixel base tags are configured for public pages where tracking is enabled.
- [ ] UTM parameters persist from landing page visit through form submission.
- [ ] Lead records include UTM and referrer data.
- [ ] A conversion event fires only after the lead endpoint returns success.
- [ ] Failed submissions do not fire conversion events.
- [ ] Tracking behavior works for both Next.js forms and WordPress landing forms.
- [ ] Tracking IDs are configurable per environment.

## Blocked by

- Issue 6: Build centralized lead capture

## Issue 9: Document operations, backup and editor guardrails

## What to build

Document the operational practices needed to run the hybrid stack safely after launch. The docs should cover staging, production, backup/restore, WordPress updates, editor permissions and landing page guardrails.

This is HITL because the final runbook needs owner confirmation from the dev/team and stakeholder expectations around editing rights.

## Acceptance criteria

- [ ] Staging and production responsibilities are documented.
- [ ] Backup scope includes WordPress database, uploads, custom plugin code and lead data.
- [ ] Restore procedure is documented and tested on staging.
- [ ] WordPress plugin/theme update procedure is documented.
- [ ] Editor guardrails explain allowed landing page customization and the no arbitrary JavaScript rule.
- [ ] Guidance explains when a stakeholder can edit directly and when dev review is required.
- [ ] A short handover checklist exists for VTN editors.

## Blocked by

- Issue 5: Proxy WordPress landing pages at `/dao-tao/{slug}`
- Issue 6: Build centralized lead capture
- Issue 7: Add preview, publish and revalidation workflow

## Dependency Order

1. Issue 1: Establish WordPress CMS foundation
2. Issue 2: Expose structured VTN content API
3. Issue 3: Replace static Next data with CMS data
4. Issue 4: Add `/khoa-hoc/{slug}` course detail pages
5. Issue 5: Proxy WordPress landing pages at `/dao-tao/{slug}`
6. Issue 6: Build centralized lead capture
7. Issue 7: Add preview, publish and revalidation workflow
8. Issue 8: Add tracking and conversion instrumentation
9. Issue 9: Document operations, backup and editor guardrails

Issues 5 and 6 can start after Issue 1 and do not need to wait for Issue 3. Issue 8 should wait for Issue 6 because conversion tracking must be tied to successful durable lead storage.

## Notes For Publishing To An Issue Tracker

- Publish in dependency order so blocker references can point to real issue IDs.
- Apply the repo's ready-for-agent label once issue tracker and triage vocabulary are configured.
- Keep issue bodies behavior-focused. Avoid embedding file paths unless implementation has already created stable modules.
- Mark Issue 5 and Issue 9 as HITL because they require environment/stakeholder validation.
