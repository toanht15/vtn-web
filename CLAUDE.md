# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev       # Start dev server (Next.js)
pnpm build     # Production build
pnpm start     # Run production server
pnpm lint      # ESLint check
```

Package manager is **pnpm** (v9.5.0). Do not use npm or yarn.

## Architecture

This is a **Next.js 16 / React 19** marketing site for "Việt Tinh Nguyên" (VTN), an education company offering professional certification courses. The site is in Vietnamese.

**Stack:** Next.js App Router · TypeScript · Tailwind CSS v4 · shadcn/ui (new-york style) · Radix UI · Lucide icons

### Key directories

- `app/` — App Router pages. One file per route: `/`, `/khoa-hoc`, `/blog`, `/lien-he`, `/gioi-thieu`.
- `components/site/` — Site-specific layout primitives: `SitePageShell` (wraps every page with header + footer), `SiteHeader`, `SiteFooter`, `Container`.
- `components/ui/` — shadcn/ui components (accordion, button, card, input, label). Add new ones via `npx shadcn@latest add <component>`.
- `lib/types.ts` — All shared TypeScript types (`Category`, `University`, `Course`, `Cohort`, `BlogCategory`, `BlogPost`, `CompanyInfo`, `FaqItem`, etc.).
- `lib/data/` — Static content split by domain: `courses.ts` (`categories`, `universities`, `courses` with nested `cohorts`), `blog.ts` (`blogCategories`, `blogPosts`), `site.ts` (`companyInfo`, `navItems`, `partnerBadges`, `faqs`).
- `lib/site-data.ts` — Barrel re-exporting everything from `lib/data/`. Pages import from `@/lib/site-data`.
- `lib/utils.ts` — `cn()` helper (clsx + tailwind-merge).
- `components/site/markdown.tsx` — `<Markdown>` wrapper (react-markdown + remark-gfm) for Markdown content fields (`Course.instructors/info/syllabus`, `BlogPost.body`).
- `docs/data-model.md` — Full data-model reference: entities, fields, relationships, display logic, and how to add courses/posts.
- `html/` — Original static HTML mockups used as design reference. Not served by Next.js.

### Page shell pattern

Every page uses `SitePageShell` from `components/site/site-page-shell.tsx`. It accepts slots for a hero section (`headerBackground`, `headerContent`, `headerClassName`) and renders `SiteHeader` + `SiteFooter` around page content.

### Styling conventions

Tailwind CSS v4 with CSS-variable-based theming defined in `app/globals.css`. Brand colors are defined as Tailwind theme tokens:

- `vtn-purple` (#5142f3) — primary brand color
- `vtn-lime` (#d4f500) — accent / CTA background
- `vtn-red` (#ef493d) — destructive / highlight
- `vtn-lavender` (#f2f0ff) — page background
- `vtn-dark` (#2f2f2f) — dark text / dark sections

Reusable CSS utility classes are defined in `@layer components` in `globals.css`: `.section-title`, `.section-sub`, `.btn-lime`, `.btn-red`, `.placeholder-block`, `.deco-bar`, `.dark-divider`, `.no-scrollbar`, etc.

Pages that use client hooks (state, effects, IntersectionObserver) must declare `"use client"` at the top.

### Content updates

All visible text, data arrays, and static copy live in `lib/data/` (re-exported via `lib/site-data.ts`). Types for those data structures are in `lib/types.ts`. Pages import from `@/lib/site-data` and render directly — there is no CMS or API layer.

The courses/blog data model (entities, fields, relationships, which fields are Markdown, and how to add a course or blog post) is documented in **`docs/data-model.md`** — read it before changing data shapes. Key points: entity IDs are kebab-case slugs; `Course.instructors/info/syllabus` and `BlogPost.body` are Markdown; a course appears on the homepage with a countdown when its `registrationDeadline` is in the future; blog posts with `hotOffer` feed the "Ưu đãi" spots.
