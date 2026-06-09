# AGENTS.md

Canonical guidance for AI coding agents working in this repository. (`CLAUDE.md` imports this file.)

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

- `app/` — App Router pages. One file per route: `/`, `/khoa-hoc`, `/blog`, `/blog/[slug]`, `/lien-he`, `/gioi-thieu`.
- `components/site/` — Site-specific layout primitives: `SitePageShell` (wraps every page with header + footer), `SiteHeader`, `SiteFooter`, `Container`. Also feature components like `AboutExperience` (the `/gioi-thieu` page), modals, and cards.
- `components/ui/` — shadcn/ui components (accordion, button, card, input, label). Add new ones via `npx shadcn@latest add <component>`.
- `lib/types.ts` — All shared TypeScript types (`Category`, `University`, `Course`, `Cohort`, `BlogCategory`, `BlogPost`, `CompanyInfo`, `FaqItem`, etc.).
- `lib/data/` — Static content split by domain: `courses.ts` (`categories`, `universities`, `courses` with nested `cohorts`), `blog.ts` (`blogCategories`, `blogPosts`), `site.ts` (`companyInfo`, `navItems`, `partnerBadges`, `faqs`).
- `lib/site-data.ts` — Barrel re-exporting everything from `lib/data/`. Pages import from `@/lib/site-data`.
- `lib/utils.ts` — `cn()` helper (clsx + tailwind-merge).
- `components/site/markdown.tsx` — `<Markdown>` wrapper (react-markdown + remark-gfm) for Markdown content fields (`Course.instructors/info/syllabus`, `BlogPost.body`).
- `docs/data-model.md` — Full data-model reference: entities, fields, relationships, display logic, and how to add courses/posts.
- `CONTEXT.md` — Domain glossary (BlogPost, News Card, Blog Preview Popup, etc.). Read it for product/domain language.
- `html/` — Original static HTML mockups used as design reference. Not served by Next.js.

### Page shell pattern

Every page uses `SitePageShell` from `components/site/site-page-shell.tsx`. It accepts slots for a hero section (`headerBackground`, `headerContent`, `headerClassName`) and renders `SiteHeader` + `SiteFooter` around page content.

## Styling conventions

Tailwind CSS v4 with CSS-variable-based theming defined in `app/globals.css`. Brand colors are Tailwind theme tokens declared in the `@theme` block — these values are the source of truth:

| Token | Hex | Role |
|-------|-----|------|
| `vtn-blue` | `#1e40af` | Primary brand color (links, headings, panels) |
| `vtn-lime` | `#c7dd3c` | Accent / CTA background (with `vtn-lime-deep` `#bcd233` for hover) |
| `vtn-red` | `#e5483d` | Urgency / destructive only (with `vtn-red-deep` `#d63b32`) |
| `vtn-lavender` | `#eef5ff` | Page background |
| `vtn-dark` | `#0f172a` | Dark text / dark sections |
| `vtn-graybar` | `#cbd5e1` | Decorative bars / muted UI |

> **Note:** The token is `vtn-blue`, not `vtn-purple` (an older name that was renamed). The brand is blue (`#1e40af`), never purple.

### Palette discipline

- **Blue is primary**, **lime is the single accent**, **red is reserved for urgency** (countdowns, hot offers, destructive/error states) — do not use red for plain decoration.
- Keep the palette tight: blue + lime + red + neutrals. Avoid introducing off-palette hues (pink, teal, amber, purple, sky-blue). The `/gioi-thieu` (About) page was deliberately brought back in line with this palette — keep it consistent.
- Ambient glows/gradients use blue (`rgba(30, 64, 175, …)`) and lime (`rgba(199, 221, 60, …)`) tints only.

### Accessibility (WCAG AA)

Maintain ≥ 4.5:1 contrast for normal text and ≥ 3:1 for large text. Watch low-opacity white text on blue panels and muted slate text on light backgrounds. Lime is only ever used as text on dark backgrounds (it fails contrast as text on light).

### Reusable CSS classes

Defined in `@layer components` in `globals.css`: `.section-title`, `.section-sub`, `.section-dark`, `.btn-lime`, `.btn-red`, `.surface-card`, `.surface-panel`, `.blue-panel`, `.interactive-lift`, `.placeholder-block`, `.deco-bar`, `.dark-divider`, `.no-scrollbar`, and the `.about-momo-*` family for the About page.

> **Tailwind gotcha:** shadcn/ui utilities can override custom `@layer components` classes. If a color fix doesn't apply, raise selector specificity or use `!important`.

### Client components

Pages/components that use client hooks (state, effects, IntersectionObserver, GSAP) must declare `"use client"` at the top.

## Content updates

All visible text, data arrays, and static copy live in `lib/data/` (re-exported via `lib/site-data.ts`). Types for those data structures are in `lib/types.ts`. Pages import from `@/lib/site-data` and render directly — there is no CMS or API layer.

The courses/blog data model (entities, fields, relationships, which fields are Markdown, and how to add a course or blog post) is documented in **`docs/data-model.md`** — read it before changing data shapes. Key points: entity IDs are kebab-case slugs; `Course.instructors/info/syllabus` and `BlogPost.body` are Markdown; a course appears on the homepage with a countdown when its `registrationDeadline` is in the future; blog posts with `hotOffer` feed the "Ưu đãi" spots.

## Agent skills

### Issue tracker

Issues and PRDs are tracked in GitHub Issues on `toanht15/vtn-ui-demo-site` via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default triage vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `CONTEXT.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
