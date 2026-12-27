# Implementation Plan

## Phase 1 - Project Foundation

**Status:** Completed

### 1. Objective

Establish the visual, structural, and technical foundation for ARSIP.01
before any marketplace or backend functionality is implemented.

Phase 1 must preserve the existing Next.js App Router project and
configuration. It must not add product data, Supabase, authentication,
admin routes, catalog interactions, or future-phase dependencies.

### 2. Current project assessment

- The project is a working Next.js 16 App Router application.
- React 19, TypeScript 5, Tailwind CSS 4, and the Turbopack CSS loader
  are already configured.
- The root route is currently the Create Next App demo.
- The root layout uses Geist and Geist Mono, not the approved ARSIP.01
  typefaces.
- Global CSS contains default light/dark variables and a fallback
  `Arial` body font.
- Metadata still identifies the application as "Create Next App".
- The document language is currently `en`.
- There are no shared application layout or UI components.
- Baseline lint and production build pass.

No project recreation or directory migration is required.

### 3. Design token specification

Define the approved PRD palette as Tailwind theme variables in
`app/globals.css`.

#### Core palette

- Paper: `#FAFAFA`
- White: `#FFFFFF`
- Light Zinc: `#F4F4F5`
- Ink: `#111111`
- Muted: `#71717A`
- Soft Zinc: `#D4D4D8`
- Cobalt: `#2563EB`
- Emerald: `#059669`
- Amber: `#D97706`

#### Status palette

- Available:
  - background `#DCFCE7`
  - text `#166534`
- Booked:
  - background `#FEF3C7`
  - text `#92400E`
- Sold:
  - background `#F3F4F6`
  - text `#6B7280`

Expose semantic names rather than only raw hex values. Suggested names
include:

- `--color-paper`
- `--color-white`
- `--color-light-zinc`
- `--color-ink`
- `--color-muted`
- `--color-soft-zinc`
- `--color-cobalt`
- `--color-emerald`
- `--color-amber`
- `--color-status-available-bg`
- `--color-status-available-text`
- `--color-status-booked-bg`
- `--color-status-booked-text`
- `--color-status-sold-bg`
- `--color-status-sold-text`

Tailwind 4 theme mappings should mirror these variables so components
use semantic utilities such as `bg-paper`, `text-ink`, and
`border-soft-zinc`.

### 4. Typography plan

Configure both approved typefaces with `next/font/google` in the root
layout:

- Plus Jakarta Sans for normal interface copy.
- JetBrains Mono for reference numbers, categories, labels, metadata,
  technical details, and small uppercase information.

Implementation approach:

- Import `Plus_Jakarta_Sans` and `JetBrains_Mono` from `next/font/google`.
- Assign stable CSS variables to the root layout, for example:
  - `--font-jakarta-sans`
  - `--font-jetbrains-mono`
- Map Tailwind font families to those variables.
- Remove all Geist references and the generic `Arial` fallback.
- Use readable size, weight, and line-height scales instead of decorative
  display typography.
- Preserve mono text for archival/technical emphasis and avoid using icons
  or tracking where text is sufficient.

No font package installation is required because Next.js provides
`next/font`.

### 5. Global CSS architecture

Update `app/globals.css` while retaining Tailwind's `@import "tailwindcss"`
entry:

1. Define root CSS variables for the ARSIP.01 palette.
2. Map palette and font variables through `@theme inline`.
3. Remove the automatic `prefers-color-scheme: dark` override.
4. Set the default body background to Paper and foreground to Ink.
5. Set Plus Jakarta Sans as the default UI font.
6. Add a restrained base reset for links, buttons, images, and form
   controls.
7. Define consistent focus-visible styling with a visible cobalt or
   outline treatment.
8. Define shared layout constraints, spacing, and text treatment only
   when they are reusable across future pages.
9. Keep component-specific marketplace styling in components or future
   route files rather than accumulating one-off selectors in the global
   stylesheet.

Use thin borders, modest radii, and no heavy shadows, gradients, or
decorative background effects. The CSS foundation should support future
four-column, tablet, and two-column catalog layouts without prebuilding
catalog UI.

### 6. Root layout and metadata

Update `app/layout.tsx` as follows:

- Replace Geist and Geist Mono with Plus Jakarta Sans and JetBrains Mono.
- Set `lang="id"` on the root HTML element.
- Apply font variables and global layout classes to `html` or `body`.
- Replace generated metadata with ARSIP.01-specific static metadata.
- Use `metadata.title` as "ARSIP.01" or a suitable template for future
  routes.
- Use a concise Indonesian or English-compatible description reflecting
  curated pre-owned marketplace inventory.
- Set the application to a neutral light theme.
- Preserve the required root `html` and `body` structure.
- Add the shared page shell components around `children`.

Metadata should remain static in Phase 1. Dynamic product metadata belongs
to the product detail phase.

### 7. Reusable component architecture

Create only foundational components in Phase 1:

#### Layout components

- `components/layout/container.tsx`
  - Provides consistent horizontal and responsive page width.
- `components/layout/header.tsx`
  - Renders the ARSIP.01 wordmark and foundation-level navigation shell.
  - Phase 1 should not implement search or contact behavior.
- `components/layout/footer.tsx`
  - Provides a minimal shared footer foundation.
  - Phase 1 should not invent a WhatsApp number or detailed company copy.

#### UI components

- `components/ui/button.tsx`
  - Typed variants for primary, secondary, and text actions.
  - Uses semantic palette and accessible focus styles.
  - `type="button"` is the default unless explicitly overridden.
- `components/ui/status-badge.tsx`
  - Supports Available, Booked, Sold, and admin-only Unavailable.
  - Uses the approved status background/text pairs.
  - Uses JetBrains Mono for status labels.

Keep components Server Component-compatible by default. Add
`"use client"` only when actual interaction requires it. Phase 1 does not
need a client state implementation.

### 8. Homepage foundation scope

Replace the Create Next App demo in `app/page.tsx` with a minimal
ARSIP.01 foundation view only.

It may show:

- The brand wordmark.
- The approved tagline.
- A restrained foundation-style heading.

It must not implement:

- Product cards.
- Search.
- Filters.
- Sorting.
- Catalog counts.
- Product detail links.
- WhatsApp purchase actions.
- Admin functionality.

The homepage remains a small shell until Phase 2.

### 9. Required dependencies

No Phase 1 dependency changes are required.

Existing dependencies already cover the foundation:

- `next`
- `react`
- `react-dom`
- `tailwindcss`
- `@tailwindcss/turbopack`
- `typescript`
- `eslint`
- `eslint-config-next`

Do not install icon libraries, component libraries, Supabase packages,
form libraries, validation libraries, or testing frameworks in Phase 1.

Google fonts are loaded through `next/font/google`; no external font CSS
or additional package is needed.

### 10. Planned files

Create:

- `components/layout/container.tsx`
- `components/layout/header.tsx`
- `components/layout/footer.tsx`
- `components/ui/button.tsx`
- `components/ui/status-badge.tsx`
- `docs/design-reference/homepage.html` from the approved Google Stitch
  homepage reference

Modify:

- `app/layout.tsx`
- `app/globals.css`
- `app/page.tsx`
- `README.md`

Create or adjust only if specifically required during implementation:

- `public/images/`
- Brand or favicon assets, but only where approved source assets exist

Do not modify:

- `package.json`
- `package-lock.json`
- `tsconfig.json`
- `next.config.ts`
- `eslint.config.mjs`

### 11. Implementation sequence

1. Replace the default fonts and metadata in the root layout.
2. Add the ARSIP.01 palette and typography variables to global CSS.
3. Remove default dark-theme and scaffold styles.
4. Create the container, header, and footer layout components.
5. Create the foundation button and status badge components.
6. Add the shared layout shell to `app/layout.tsx`.
7. Use `docs/design-reference/homepage.html` as the sole primary visual
   reference for homepage implementation.
8. Update README content if it is directly related to the foundation.
9. Run targeted lint and TypeScript/Next.js build validation.
10. Review desktop and mobile rendering for overflow and type behavior.

### 12. Google Stitch and visual constraints

The primary visual reference for the ARSIP.01 homepage is the provided
single Google Stitch HTML file:
`docs/design-reference/homepage.html`.

The reference is preserved in the project as documentation and must not
be modified into application code. Homepage implementation must begin only
after the Phase 1 foundation is approved or implementation is explicitly
authorized.

When supplied, the homepage should follow the reference's structure,
spacing, typography, hierarchy, and responsive behavior while preserving
the approved PRD palette and brand direction. The reference should not be
combined with other speculative homepage references or used to introduce
generic marketplace patterns.

Before homepage implementation is authorized:

- Do not invent or redesign the homepage.
- Do not implement product cards or catalog interaction.
- Do not add placeholder visual sections presented as an approved design.
- Do not modify or overwrite `docs/design-reference/homepage.html` while
  implementing application code.

Visual rules for this phase:

- Follow an Editorial Archive / Physical Archive direction.
- Keep the interface sparse and legible.
- Use paper, white, ink, zinc, and restrained accent colors.
- Use thin borders rather than heavy shadows.
- Avoid oversized decorative elements and unnecessary icons.
- Avoid excessive rounded corners.
- Avoid gradients and repetitive dashboard-like cards.
- Use product photography as the visual focus in later catalog work.

### 13. Risks and assumptions

- The reference HTML may include CDN assets or embedded media that should
  be reviewed and adapted rather than copied blindly into Next.js.
- Final logo and favicon artwork may not exist.
- The production WhatsApp number is unknown and should not be invented.
- Plus Jakarta Sans and JetBrains Mono must be validated during builds.
- The Next 16 font API and Tailwind 4 theme syntax must follow the local
  documentation rather than older framework conventions.
- Cache Components and experimental configuration must remain unchanged.

### 14. Phase 1 acceptance criteria

- [x] The Create Next App interface and branding are removed.
- [x] Plus Jakarta Sans and JetBrains Mono are configured through
  `next/font/google`.
- [x] The root layout uses `lang="id"`.
- [x] ARSIP.01 metadata replaces generated metadata.
- [x] Approved palette tokens are available to Tailwind and global CSS.
- [x] Status badge tokens match the PRD exactly.
- [x] Automatic dark mode styling is removed.
- [x] Shared container, header, footer, button, and status badge foundations
  exist.
- [x] Components use explicit TypeScript types.
- [x] No future-phase UI or backend behavior is implemented.
- [x] Existing project configuration remains unchanged.
- [x] `npm run lint` passes.
- [x] `npm run build` passes.
- [x] Desktop and mobile foundation views have no horizontal overflow.

### 15. Verification completed

- Verified with `npm run lint` on 2026-12-27: passed.
- Verified with `npm run build` on 2026-12-27: passed.
- Verified TypeScript as part of the Next.js production build: passed.
- No dependencies or project configuration files were changed.
- The complete homepage remains deferred to Phase 2.

## Phase 2 - Marketplace Frontend

**Status:** Completed

### Implemented scope

- Responsive editorial homepage based on the Stitch desktop and mobile
  catalog reference.
- Compact hero with the approved tagline and marketplace description.
- Catalog heading and registered item count.
- Combined search, category, status, condition, and sorting controls.
- Two-column mobile, three-column tablet, and four-column desktop product grid.
- Product card with image, category, name, price, original price, condition,
  and availability.
- Empty search state and reset filter action.
- Dynamic product detail route at `/products/[slug]`.
- Product condition report, known defects, description, location, and delivery
  information.
- WhatsApp purchase action for available products.
- Disabled purchase state for booked and sold products.

### Phase 2 verification

- [x] `npm run lint` passed on 2026-12-27.
- [x] `npm run build` passed on 2026-12-27.
- [x] TypeScript validation passed as part of the production build.
- [x] The homepage and all four sample product detail routes prerender
  successfully.
- [x] No dependencies or project configuration files were changed.

## Phase 3 - Backend Integration

**Status:** Application implementation complete; local credentials and
database migration configured; public catalog rendering verified. Live
mutation and Storage verification remain pending.

### Implemented scope

- Supabase public and authenticated server/browser clients using publishable
  credentials only.
- Environment validation and `.env.example`.
- Typed PostgreSQL schema for products and ordered product images.
- Migration for product enums, constraints, updated timestamps, RLS policies,
  admin-only writes, and the private `product-images` storage bucket.
- Seed data for the four PRD sample products, kept unpublished until verified.
- Server-side product queries for the published catalog and detail routes.
- Runtime rendering for database-backed routes with loading states.
- Zod validation for product and image metadata writes.
- Admin-protected server mutations for create, update, and image metadata.
- Browser upload helper with file size/type validation and RLS-enforced access.
- Short-lived signed URLs for reading photos attached to published products.

### External setup still required

- Optionally run the seed SQL after reviewing the sample products; seed rows
  remain unpublished until verified.
- Create/assign administrator `app_metadata.arsip_role = "admin"` through a
  trusted Supabase administrative workflow before enabling writes.
- Verify live admin writes and Storage behavior against that project.

The app does not fall back silently to hardcoded products when Supabase is
missing or fails. Database errors are surfaced by the server data layer.

## Phase 4 - Admin System

**Status:** Core admin inventory and authentication implementation exists.
Live Supabase authentication and database behavior remain unverified unless
tested against the configured project.

### Existing scope

- Supabase Auth login and logout.
- Server-side admin authorization using trusted `app_metadata.arsip_role`.
- Protected admin inventory routes.
- Product create, edit, delete, image management, and publication controls.
- Database-backed product mutations guarded by server validation and RLS.

### Identifier update

- Remove editable slug and reference fields from admin product forms.
- Generate unique slugs and monotonically increasing `ARS-###` references in
  a database trigger using a PostgreSQL sequence.
- Keep existing slugs and references stable on product edits.
- Admin-created products retain the database default `APPROVED` review state.

## Phase 5 - Public Product Submissions

**Status:** Public submission code is implemented. Automatic publication is
implemented in a follow-up migration; migration application and live
Turnstile/Supabase behavior remain unverified.

### Architecture

- Add `/submit-product` as an anonymous, responsive editorial form.
- Validate product details and Turnstile response in a server action using the
  existing Zod approach.
- Consume persistent 3/hour and 10/day limits using HMAC-hashed IP addresses.
- Keep submitter contact data in a private one-to-one table rather than public
  product rows.
- Create a short-lived server-owned draft and a cryptographically random upload
  capability bound to its IP hash.
- Send one image per same-origin Route Handler request; enforce request-size
  limits, MIME allowlist, file signatures, photo count, and 5 MB per-file limit
  before storing under a server-generated unique path.
- Re-validate stored image bytes before finalization.
- Use a service-role client only in `server-only` modules and server handlers.
  Never expose its key to client components.
- Finalize submissions through a restricted service-role-only database
  function. After validation and abuse checks, it creates
  `APPROVED`, `AVAILABLE`, published products and associated private contact
  and image records atomically. No admin approval is required.
- Allow admins to hide/unpublish and restore products using the existing
  publication field, and to mark problematic products `UNAVAILABLE` without
  deleting data.
- Enforce that `UNAVAILABLE` products remain unpublished and are excluded by
  product, image, and Storage public-read policies.
- Keep private admin review tools for legacy pending submissions only.
- Add scheduled cleanup for expired drafts, abandoned uploads, and stale
  hashed rate-limit records.
- Add header and homepage calls to action and a successful-submission
  reference confirmation.

### Files created or modified

- New public route, action, and upload handler:
  `app/submit-product/`, `app/api/product-submissions/uploads/`
- Legacy pending-submission review queue and detail route:
  `app/admin/(panel)/submissions/`, `lib/admin/products.ts`,
  `app/admin/(panel)/products/actions.ts`
- New server-only submission security, image, and Supabase helpers:
  `lib/submissions/`, `lib/supabase/admin.ts`
- Updated product validation/types, catalog queries, admin form/navigation,
  home CTA, deployment configuration, and setup documentation.
- New migration:
  `supabase/migrations/20261227122100_phase5_public_product_submissions.sql`
- New migration:
  `supabase/migrations/20261227141200_phase5_auto_publish_submissions.sql`
- New migrations:
  `supabase/migrations/20261227143600_add_unavailable_product_status.sql` and
  `supabase/migrations/20261227143700_product_visibility_rls.sql`

### Database and environment requirements

- Apply all four Phase 5 migrations in timestamp order:
  `supabase/migrations/20261227122100_phase5_public_product_submissions.sql`
  and
  `supabase/migrations/20261227141200_phase5_auto_publish_submissions.sql`,
  `supabase/migrations/20261227143600_add_unavailable_product_status.sql`, and
  `supabase/migrations/20261227143700_product_visibility_rls.sql`
  after the existing catalog migration.
- The migration adds the review enum/constraint, generated identifier
  sequence/trigger, private contact and rate-limit tables, temporary draft and
  upload-slot tables, restricted functions, and approved-only public read
  policies. The follow-up migration replaces finalization so valid public
  submissions are inserted as published and approved.
- The visibility migrations add `UNAVAILABLE`, enforce it cannot be published,
  and restrict public product, image, and Storage reads to published,
  approved, available records.
- Configure `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`,
  `SUPABASE_SERVICE_ROLE_KEY`, a random `SUBMISSION_RATE_LIMIT_SECRET` of at
  least 32 characters, and `CRON_SECRET`.
- Production deployments must supply client IP headers from a trusted proxy
  that replaces incoming forwarded-IP values.
- Schedule `/api/cron/submission-cleanup` with the configured bearer secret.

### Implementation sequence

1. Extend product types, validation, database types, and migration.
2. Remove manual identifier fields and apply review-state filters to catalog
   and inventory reads.
3. Implement trusted server-only submission, CAPTCHA, rate-limit, and bounded
   upload handling.
4. Build the public form, confirmation, and submission calls to action.
5. Retain pending queue/detail pages for legacy records; new submissions are
   auto-published and do not enter the approval queue.
6. Add expired draft and rate-limit cleanup and document deployment setup.
7. Run lint, TypeScript, production build, and manual anonymous/admin flow
   tests after the migration is applied in a non-production Supabase project.

### Current verification and blockers

- `npm run lint`: passed.
- `npx tsc --noEmit`: passed.
- `npm run build`: passed.
- The Supabase CLI is unavailable, and no migration has been applied from this
  workspace. Read-only live metadata shows an empty migration history despite
  the Phase 3 product tables existing.
- Reconcile migration history before applying the create-table migration chain;
  don't rerun initial migrations blindly. SQL execution was intentionally not
  performed.
- Live RLS is enabled on `products` and `product_images`; policy definitions
  were reviewed in local migration files because the read-only connector does
  not expose them without SQL.
- End-to-end anonymous submission, Turnstile, Storage, and public publication
  still require configured server secrets and a migrated Supabase project.

## Phase 6 - Verification and Deployment

- Reconcile the live migration history before applying the Phase 3–5 migration
  chain; live product tables exist despite an empty migration list.
- Apply and verify the Phase 5 submission, auto-publication, and visibility
  migrations in a non-production Supabase project first.
- Test anonymous submissions, immediate public visibility, hidden/unavailable
  product access, and admin visibility controls.
- Test identifier uniqueness under concurrent product creation and verify
  deleted reference numbers are not reused.
- Test rate-limit boundaries, Turnstile rejection, honeypot rejection, malformed
  image content, oversized files, excessive photo counts, and expired drafts.
- Confirm pending/rejected records and their photos are inaccessible to public
  roles, and that approved records remain unpublished until explicitly
  published.
- Verify the scheduled cleanup and production proxy IP-header behavior.
- The included hourly Vercel cron schedule requires a deployment plan that
  supports hourly cron execution; otherwise configure an equivalent trusted
  external scheduler.
- Complete responsive and accessibility checks before production release.
