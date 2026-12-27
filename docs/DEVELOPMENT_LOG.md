  # Development Log

## Date

2026-12-27

## Changes

- Implemented the ARSIP.01 Phase 1 frontend foundation.
- Replaced Create Next App typography and default metadata.
- Added approved PRD color tokens and status colors.
- Established editorial archive global base styles.
- Added reusable container, header, footer, button, and status badge components.
- Added a minimal branded foundation view without implementing the catalog homepage.

## Files Modified

- `app/globals.css`
- `app/layout.tsx`
- `app/page.tsx`
- `components/layout/container.tsx`
- `components/layout/header.tsx`
- `components/layout/footer.tsx`
- `components/ui/button.tsx`
- `components/ui/status-badge.tsx`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/DEVELOPMENT_LOG.md`
- `README.md`

## Tests

- `npm run lint` - passed
- `npm run build` - passed
- Next.js production build generated the `/` and `/_not-found` routes successfully.

## Notes

- No dependency or project configuration changes were made.
- No Supabase, authentication, admin, catalog filtering, or product detail behavior was added.
- The complete homepage will follow `docs/design-reference/homepage.html` in a later phase.

---

## Phase 1 verification entry

### Date

2026-12-27

### Phase status

Implemented and verified.

### Changes made

- Reviewed the PRD, implementation plan, development log, Google Stitch reference, and project instructions.
- Verified the ARSIP.01 palette and status tokens in `app/globals.css`.
- Verified Plus Jakarta Sans and JetBrains Mono configuration in `app/layout.tsx`.
- Verified Indonesian document language and ARSIP.01 metadata.
- Verified reusable container, header, footer, button, and status badge foundations.
- Verified the homepage remains a restrained foundation view and does not implement the complete catalog.

### Files created and modified

- Created: `components/layout/container.tsx`
- Created: `components/layout/header.tsx`
- Created: `components/layout/footer.tsx`
- Created: `components/ui/button.tsx`
- Created: `components/ui/status-badge.tsx`
- Modified: `app/globals.css`
- Modified: `app/layout.tsx`
- Modified: `app/page.tsx`
- Modified: `README.md`
- Modified: `docs/IMPLEMENTATION_PLAN.md`
- Modified: `docs/DEVELOPMENT_LOG.md`

### Dependencies installed

- None.

### ESLint results

- Passed with no findings on 2026-12-27.

### Build results

- Passed with no errors on 2026-12-27.
- Next.js production build completed; `/` and `/_not-found` were generated.
- TypeScript validation completed as part of `next build`.

### Known issues

- The complete catalog homepage is intentionally not implemented in Phase 1.
- The reference contains CDN and Material Symbols usage that will need adaptation for the production Next.js implementation.
- The WhatsApp destination number is not specified in the PRD and has not been invented.

### Next recommended step

- Begin Phase 2 with the provided `docs/design-reference/homepage.html` as the primary visual reference.

---

## Phase 2 - Marketplace Frontend

### Date

2026-12-27

### Phase status

Implemented and verified.

### Changes made

- Replaced the foundation homepage with the Stitch-derived ARSIP.01 catalog.
- Added the sample product inventory and shared product types.
- Added combined search, category, status, condition, and sorting behavior.
- Added responsive product cards and an empty-state reset action.
- Added dynamic product detail routes with condition reports and WhatsApp actions.
- Updated the public header and footer to match the reference structure.

### Files created and modified

- Created: `types/product.ts`
- Created: `lib/products.ts`
- Created: `components/product/product-card.tsx`
- Created: `components/product/catalog.tsx`
- Created: `app/products/[slug]/page.tsx`
- Created: `public/images/nike-air-force-1.svg`
- Created: `public/images/canon-ef-50mm.svg`
- Modified: `app/page.tsx`
- Modified: `components/layout/header.tsx`
- Modified: `components/layout/footer.tsx`
- Modified: `components/ui/status-badge.tsx`
- Modified: `docs/IMPLEMENTATION_PLAN.md`
- Modified: `docs/DEVELOPMENT_LOG.md`

### Dependencies installed

- None.

### ESLint results

- Passed on 2026-12-27 with no findings.

### Build results

- Passed on 2026-12-27.
- TypeScript validation passed as part of `next build`.
- Homepage and four product detail routes generated successfully.

### Known issues

- Sample inventory is static and is not connected to Supabase.
- Nike and Canon use clearly labeled local SVG placeholders.
- The reference WhatsApp number is retained as the placeholder contact number.

### Next recommended step

- Begin Phase 3 by configuring Supabase, the database schema, image storage,
  and server-side product queries.

---

## Phase 3 - Backend Integration

### Date

2026-12-27

### Phase status

Application implementation complete; local Supabase credentials and the
database migration are configured, and the public catalog page has rendered
successfully. Live mutation and Storage verification remain pending.

### Changes made

- Added Supabase SSR/client dependencies and Zod validation.
- Added typed server/browser clients and environment validation.
- Added product and product-image schema migration with RLS and admin-only
  write policies.
- Added unpublished PRD sample seed rows.
- Replaced in-memory catalog reads with published product queries from
  Supabase.
- Added validated, admin-protected product mutations and image metadata
  writes.
- Added product image uploads through Supabase Storage with file constraints.
- Kept the image bucket private and used temporary signed URLs so unpublished
  inventory images remain protected by Storage RLS.
- Added request-time loading boundaries for database-backed pages.
- Added Supabase setup instructions and `.env.example`.

### Files created and modified

- Created: `.env.example`
- Created: `types/database.ts`
- Created: `lib/supabase/config.ts`
- Created: `lib/supabase/server.ts`
- Created: `lib/supabase/server-auth.ts`
- Created: `lib/supabase/browser.ts`
- Created: `lib/supabase/storage.ts`
- Created: `lib/validation/product.ts`
- Created: `lib/products/mutations.ts`
- Created: `lib/utils/currency.ts`
- Created: `supabase/migrations/20261227083900_phase3_product_catalog.sql`
- Created: `supabase/seed.sql`
- Created: `public/images/product-placeholder.svg`
- Created: `app/loading.tsx`
- Created: `app/products/[slug]/loading.tsx`
- Modified: `.gitignore`
- Modified: `README.md`
- Modified: `lib/products.ts`
- Modified: `app/page.tsx`
- Modified: `app/products/[slug]/page.tsx`
- Modified: `components/product/product-card.tsx`
- Modified: `components/product/catalog.tsx`
- Modified: `docs/IMPLEMENTATION_PLAN.md`
- Modified: `docs/DEVELOPMENT_LOG.md`
- Modified: `package.json`
- Modified: `package-lock.json`

### Dependencies installed

- `@supabase/ssr`
- `@supabase/supabase-js`
- `zod`

### ESLint results

- Passed on 2026-12-27.

### TypeScript results

- `npx tsc --noEmit` passed on 2026-12-27.
- The production build's TypeScript validation passed.

### Build results

- Initial build exposed an import boundary issue from sharing a server-only
  module's currency formatter with a client component. The formatter was moved
  to a pure utility module.
- Final `npm run build` passed on 2026-12-27.
- Catalog and detail routes use request-time Supabase queries.

### Known issues

- Mutations and Storage policies have not been exercised against the project.
- Seed rows are unpublished and must be reviewed before publishing.
- Administrator app metadata must be assigned through a trusted workflow.
- Browser image upload is authorized by Storage RLS; no admin UI is included
  in this phase.
- `npm install` reported peer-range warnings because the existing ESLint 10
  version is newer than the range declared by some nested ESLint plugins;
  lint passes with the installed versions.

### Next recommended step

- Review/publish inventory as appropriate, then verify admin writes and image
  policies before starting Phase 4.

### Runtime configuration follow-up

- Configured the ignored `.env.local` with the user-provided Supabase project
  URL and publishable key; the values are intentionally not recorded here.
- Restarted the Next.js development server and confirmed it became ready.
- The user applied the Phase 3 migration in Supabase SQL Editor.
- Retested the local homepage: its catalog section rendered and the previous
  published-catalog runtime error was absent.

---

## Phase 4 pause - Technical audit

### Date

2026-12-27

### Scope and status

- Phase 4 work was paused for this audit. No new application features,
  authentication logic, or database policies were changed during the audit.
- Phase 4 remains partial and is not acceptance-tested.

### Verified

- `npm run lint` passed with no findings.
- `npx tsc --noEmit` passed.
- `npm run build` passed. The build included `/admin`, `/admin/login`,
  `/admin/products/new`, and `/admin/products/[id]/edit`, and recognized
  `proxy.ts`.
- An unauthenticated `GET /admin/login` returned HTTP 200 and rendered the
  login form.
- An unauthenticated `GET /admin` contained the streamed redirect destination
  `/admin/login?error=unauthorized`; no fatal auth-session error was present.
- The expected no-session `AuthSessionMissingError` is now treated as an
  unauthenticated visitor in `lib/admin/auth.ts`; other auth errors still
  surface.
- Code inspection confirms the public product queries filter to published
  products; admin queries and product mutations require a valid Supabase user
  whose `app_metadata.arsip_role` is `admin`.
- The Phase 3 SQL source defines RLS policies for published public reads and
  admin-only product/image writes. The image bucket is private. The later
  Phase 4 SQL source adds admin reads for private product images.
- `.env.local` exists and is ignored by Git. Its contents were not read during
  the audit. Source/config searches found no service-role key usage; the
  configured `NEXT_PUBLIC_` URL and publishable key are public client
  credentials by design.

### Unverified functionality

- No authenticated admin account or trusted `app_metadata.arsip_role=admin`
  claim was available for end-to-end verification.
- Expired or otherwise invalid Supabase sessions and token-refresh failures
  were not exercised.
- Admin sign-in/sign-out, dashboard data, product create/edit/delete, status
  changes, publication, photo upload/preview/primary selection/removal, and
  storage cleanup have not been exercised against Supabase.
- The Phase 3 RLS and Storage policies were inspected in source but were not
  tested with both anonymous and admin credentials.
- The user confirmed applying the Phase 3 migration. There is no evidence that
  the new `20261227092600_phase4_admin_storage_read.sql` migration has been
  applied. Admin previews of private photos may fail until it is applied.
- The public catalog route was observed rendering after Phase 3 setup, but no
  published product was confirmed, so populated catalog behavior remains
  unverified.
- No automated unit or integration test suite is configured.

### Prioritized findings

1. **High - Phase 4 Storage migration is pending verification.** The new
   admin image-query code creates signed URLs for private images, while the
   Phase 3 policies only permit Storage reads for published products. Apply
   and verify the Phase 4 admin-read policy before testing admin photo
   management.
2. **High - Admin operations remain unverified.** Route rendering and static
   checks do not prove the login session, trusted admin claim, database RLS,
   or Storage permissions work together. Configure an admin claim through a
   trusted Supabase workflow, then test both allowed admin operations and
   denied anonymous/non-admin operations.
3. **Medium - Primary-photo insertion can conflict with the unique index.**
   `product_images_one_primary_per_product` allows one primary image, but
   `addProductImage` inserts a requested primary before clearing the existing
   primary. A request to add a replacement as primary can fail the unique
   constraint. The current client generally changes the primary through a
   separate action; that path has not been tested.
4. **Medium - Storage/database cleanup is not atomic.** A failure after a
   product or image row is deleted can leave private orphaned objects;
   `addProductImage` can also leave an upload behind if its preliminary
   metadata lookup fails. Error messages surface some partial failures, but
   recovery/cleanup behavior needs a tested design.
5. **Medium - Git has no tracked project baseline.** The Git root is
   `/home/rizal` on branch `master`; no files under `Projects/arsip-01` are
   tracked and the tracked diff is empty. Project files therefore all appear
   untracked, so Git cannot distinguish the partial Phase 4 edits from the
   earlier project state. The parent repository also contains unrelated
   untracked files outside this project.
6. **Low - Admin-role helper privilege hardening.** PostgreSQL grants function
   execution to `PUBLIC` by default. The migration explicitly grants
   `is_arsip_admin()` to `authenticated` but does not revoke the default
   `PUBLIC` privilege. The function returns only a role boolean and RLS still
   controls table access, but execution can be narrowed to authenticated
   callers.
7. **Low - Setup documentation is behind the partial implementation.**
   `README.md` and `docs/IMPLEMENTATION_PLAN.md` do not yet describe the new
   Phase 4 migration or current partial Phase 4 state.

### Changes made during partial Phase 4 work

- Created admin login, protected dashboard, product editor, and image manager
  routes/components under `app/admin/` and `components/admin/`.
- Created `lib/admin/actions.ts`, `lib/admin/auth.ts`,
  `lib/admin/products.ts`, and `lib/admin/types.ts`.
- Created `proxy.ts` for Supabase session refresh on admin requests.
- Created `supabase/migrations/20261227092600_phase4_admin_storage_read.sql`.
- Modified `lib/products/mutations.ts` and
  `lib/validation/product.ts` for admin product/photo operations and
  validation.
- Handled the expected no-session `AuthSessionMissingError` in
  `lib/admin/auth.ts`.

All of these files are currently untracked along with the rest of the project;
the list above identifies the files created or modified during this partial
Phase 4 work, not a Git diff.

### Recommended next steps

1. Establish a project-scoped Git baseline before making further changes.
2. Apply and verify the Phase 4 Storage migration in Supabase.
3. Verify trusted admin provisioning and test authentication, RLS, Storage,
   CRUD, publication, expired sessions, and partial-failure cleanup end to end.
4. Fix primary-photo replacement so it preserves the unique-primary invariant.
5. Update setup documentation and reconcile `docs/IMPLEMENTATION_PLAN.md` with
   the partial Phase 4 files only after deciding whether to resume or discard
   that work.

---

## Phase 3 Supabase configuration audit

### Date

2026-12-27

### Scope and access limits

- Read the PRD, both local SQL migrations, `supabase/seed.sql`, product
  queries/mutations, Supabase client/configuration code, database types, and
  admin authorization helper.
- This was a source-code audit only. The Supabase CLI and `psql` are
  unavailable, and no `SUPABASE_DB_URL` is configured in the process
  environment. The local environment file exposes only the public project URL
  and publishable-key variable names; their values were not read or printed.
- Consequently, the live migration history, deployed schema, deployed RLS and
  Storage policies, and current bucket settings could not be queried. The
  earlier user report that the Phase 3 migration was applied is noted, but is
  not independent verification. There is no evidence in this audit that the
  Phase 4 Storage-read migration has been applied.
- No migration or SQL statement was executed. No database, Storage,
  authentication, application source, or policy configuration was changed.

### Source findings

- Two local migrations exist:
  - `20261227083900_phase3_product_catalog.sql`
  - `20261227092600_phase4_admin_storage_read.sql`
- The Phase 3 migration defines `products` with UUID identity, unique checked
  slug and reference, constrained title/price/category fields, condition and
  availability enums, publication state, and timestamps. It defines
  `product_images` with a cascading product foreign key, unique storage path,
  alt text, ordering, defect label, and a partial unique index allowing at
  most one primary image per product.
- Product categories, conditions, and statuses match the application’s
  TypeScript unions. The image foreign-key relationship matches the generated
  application database type. The PRD’s optional content fields and separate
  image-record model are represented.
- `set_updated_at()` updates the product timestamp on updates. Its function
  uses an empty `search_path` and does not accept caller-provided table names.
- Both tables have RLS enabled. Public/ordinary authenticated reads are
  limited to published products and their images. An authenticated
  administrator is selected by the JWT `app_metadata.arsip_role` claim and
  receives the `FOR ALL` policies for product and image rows. The helper reads
  `auth.jwt()` and is `SECURITY INVOKER`; the policies do not rely on a
  client-controlled user metadata claim.
- The `product-images` bucket is configured private, with a 5 MiB limit and
  JPEG/PNG/WebP allowlist. Phase 3 source permits reads of images belonging to
  published products and limits object insert, update, and delete to
  authenticated administrators. The Phase 4 migration adds admin-only object
  reads for private/unpublished image previews.
- Public catalog queries additionally filter products to `published = true`.
  They request signed URLs for image objects. Admin authorization is checked
  in application server helpers as well as by the database policies.
- Seed SQL inserts four sample products as unpublished. It does not create
  image rows or make sample inventory publicly visible.

### Verification status

- **Verified from source:** the schema definition, product/image relationship,
  RLS policy definitions, admin claim check, bucket definition, Storage policy
  definitions, migration filenames present locally, and query/mutation
  behavior described above.
- **Not verified live:** which migrations are recorded/applied remotely;
  whether the live schema, policies, bucket privacy, size/type limits, or seed
  data match local source; and whether anonymous/admin requests are actually
  allowed or denied as intended.
- Migration comparison is therefore **inconclusive**, not a pass: both local
  files were identified, but the remote migration history was inaccessible.

### Prioritized security findings and recommendations

1. **High - Remote migration state is unknown.** In particular, private image
   previews depend on the Phase 4 admin Storage-read policy. Through a
   trusted, read-only database administration path, compare the remote
   migration history and inspect deployed policies/bucket settings against
   both local migrations before relying on them. Do not execute migrations as
   part of this audit.
2. **High - RLS and Storage enforcement are source-reviewed only.** In a
   controlled environment, test anonymous, authenticated non-admin, and
   administrator access for unpublished/published products and images, plus
   object upload, read, update, and delete. Verify that the admin claim is
   provisioned only through a trusted server-side workflow.
3. **Medium - Storage and relational mutations are not atomic.** Product or
   image deletion can remove database rows before object cleanup fails, and
   uploads can be orphaned by later metadata failures. Add observable cleanup
   or reconciliation and test partial failures before production use.
4. **Medium - Primary-image replacement has an ordering race.** The partial
   unique index enforces at most one primary image, while `addProductImage()`
   can insert a new primary before clearing the old one. Use a transaction/RPC
   or safely clear/set the primary in an operation that preserves the
   invariant under concurrent requests.
5. **Low - Admin helper execution can be narrowed.** PostgreSQL grants
   function execution to `PUBLIC` by default. The migration grants
   `is_arsip_admin()` to `authenticated` without revoking the default grant.
   The function returns only a boolean and does not bypass RLS, but a future
   hardening migration can revoke `PUBLIC`/`anon` execution and retain the
   authenticated grant.

### Git state

- The project now has its own repository rooted at `/home/rizal/Projects/arsip-01`,
  on branch `master`, with initial commit
  `0633ff19e35de663f330b3ce934b8d9659c8512d`.
- The project working tree was clean before this audit entry was appended.
  The earlier audit entry’s statement that all project files were untracked
  described the pre-baseline state and is superseded by this entry.

---

## Admin layout instant-navigation fix

### Date

2026-12-27

### Changes

- Moved `connection()` and `requireAdminPage()` from the admin panel layout
  into an async Server Component rendered inside a local `<Suspense>` boundary.
- Added a neutral, accessible loading fallback that displays no admin shell or
  protected page content before server-side authorization completes.
- Preserved `requireAdminPage()` and the existing authorization checks for
  admin queries and mutations.
- Kept `connection()`; no route was opted out of instant-navigation validation.

### Files modified

- `app/admin/(panel)/layout.tsx`
- `docs/DEVELOPMENT_LOG.md`

### Dependencies

- None installed.

### Validation

- `npm run lint` - passed.
- `npx tsc --noEmit` - passed.
- `npm run build` - passed on Next.js 16.5.3.
- The production build completed with Cache Components and Partial
  Prefetching enabled. `/admin/products/new` was listed as partially
  prerendered with dynamic server-streamed content (`◐`).

### Known limitations

- No live Supabase login or route authorization test was run. The change
  preserves the existing server-side auth guard, but runtime behavior for
  anonymous, non-admin, and admin sessions remains separately unverified.

---

## Phase 5 - Generated identifiers, public submissions, and moderation

### Date

2026-12-27

### Changes

- Added an unapplied Phase 5 migration for a PostgreSQL reference sequence,
  database-generated unique slugs, and database-enforced immutable generated
  identifiers.
- Added a separate review status. Public submissions are created as pending,
  available, and unpublished; database constraints and public-read policies
  prevent pending or rejected items from appearing in the public catalog.
- Added private submitter contact, rate-limit, short-lived draft, and upload
  slot tables with restrictive grants and RLS.
- Added service-role-only submission rate-limit/finalization functions and an
  authenticated-admin-only atomic approval/rejection function. Approval keeps
  the product unpublished.
- Added the responsive `/submit-product` form, Turnstile verification,
  honeypot, Zod server validation, database-backed 3/hour and 10/day limits
  keyed by HMAC-hashed client IP, and per-image bounded upload handling.
- Added server-side image size, MIME allowlist, and file-signature checks,
  unique storage paths, stored-image revalidation, and scheduled cleanup for
  expired drafts/uploads and old rate-limit records.
- Added the admin pending queue and detail page with private signed photo URLs,
  plus approve/reject actions and an admin navigation link.
- Removed manual slug/reference entry from the admin editor, filtered public
  reads to approved products, and made sample seed inserts compatible with
  database-generated identifiers.
- Added public submission calls to action and documented migration, secrets,
  proxy, and cron setup.

### Files created and modified

- Created: `app/submit-product/page.tsx`
- Created: `app/submit-product/actions.ts`
- Created: `app/api/product-submissions/uploads/route.ts`
- Created: `app/api/cron/submission-cleanup/route.ts`
- Created: `app/admin/(panel)/submissions/page.tsx`
- Created: `app/admin/(panel)/submissions/[id]/page.tsx`
- Created: `components/product/product-submission-form.tsx`
- Created: `components/product/submission-turnstile.tsx`
- Created: `lib/submissions/images.ts`
- Created: `lib/submissions/security.ts`
- Created: `lib/submissions/types.ts`
- Created: `lib/supabase/admin.ts`
- Created: `supabase/migrations/20261227122100_phase5_public_product_submissions.sql`
- Created: `vercel.json`
- Modified: `.env.example`, `README.md`, `app/admin/(panel)/products/actions.ts`,
  `app/page.tsx`, `components/admin/admin-shell.tsx`,
  `components/admin/product-editor.tsx`, `components/layout/header.tsx`,
  `docs/PRD.md`, `docs/IMPLEMENTATION_PLAN.md`,
  `docs/DEVELOPMENT_LOG.md`, `lib/admin/products.ts`, `lib/products.ts`,
  `lib/products/mutations.ts`, `lib/supabase/config.ts`,
  `lib/validation/product.ts`, `supabase/seed.sql`, `types/database.ts`,
  `types/product.ts`.

### Validation

- `npm run lint` - passed.
- `npx tsc --noEmit` - passed.
- `npm run build` - passed on Next.js 16.5.3 with Cache Components enabled.
- `git diff --check` - passed.
- Production-server smoke tests on an isolated port returned HTTP 200 for `/`
  and `/submit-product`. The anonymous `/admin/submissions` response contained
  a redirect marker to `/admin/login` and did not contain the moderation page
  heading. This does not verify authenticated admin behavior.
- The unauthenticated scheduled-cleanup endpoint returned HTTP 503 because
  cron configuration is not present in the current runtime.

### Unverified functionality and limitations

- The Phase 5 migration has not been applied. The Supabase CLI and `psql` are
  unavailable, and no direct database session was used. SQL, schema, grants,
  RLS, trigger, and RPC behavior are code-inspected only.
- Anonymous submission, Turnstile verification, rate-limit boundaries,
  Storage uploads and cleanup, database-generated identifiers, and
  admin/non-admin moderation behavior have not been exercised against a live
  Supabase project.
- Do not enable public submission until the migration is applied and the
  server-only service-role, Turnstile, rate-limit HMAC, and cron secrets are
  configured. The local environment file was not read or printed.
- Production IP rate limiting depends on a trusted deployment proxy replacing
  client-supplied forwarded-IP headers. Hourly Vercel cleanup requires a plan
  that supports hourly cron jobs or an equivalent external scheduler.
- The first production build attempt rejected explicit Route Handler `runtime`
  segment settings under the installed Cache Components configuration. The
  settings were removed; the final production build passed.

### Next steps

1. Review and apply the Phase 5 migration in a non-production Supabase project.
2. Configure server-only secrets and a Turnstile site key; confirm the
   deployment proxy's client-IP header behavior.
3. Test anonymous, non-admin, and admin paths, including rejected/pending
   visibility, identifier concurrency/deletion behavior, upload validation,
   rate limits, and cleanup.
4. Verify the configured hourly cron schedule before enabling production
   submissions.

---

## Phase 5 direct-publication update

### Date

2026-12-27

### Changes

- Added a follow-up Phase 5 migration that auto-approves and publishes public
  submissions after server validation, Turnstile verification, rate limiting,
  and photo validation.
- Updated submission-page copy to explain immediate catalog publication.
- Updated the PRD, implementation plan, and setup instructions.

### Files Modified

- `supabase/migrations/20261227141200_phase5_auto_publish_submissions.sql`
- `app/submit-product/page.tsx`
- `components/product/product-submission-form.tsx`
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/DEVELOPMENT_LOG.md`
- `README.md`

### Tests

- `npm run lint` - passed.
- `npx tsc --noEmit` - passed.
- `npm run build` - passed.
- `git diff --check` - passed.
- No live Supabase migration or Turnstile test performed.

### Notes

- The Phase 5 schema and follow-up migration are not applied to Supabase in this
  environment; the Supabase CLI and a database connector are unavailable.
- Supabase connector authorization was declined, so no remote database changes
  were made.
- Public submissions remain protected by server-side validation, Turnstile,
  hashed-IP rate limits, private contact storage, and server-only uploads.
- Until the Turnstile site key and server secrets are configured, the public
  form remains disabled.

---

## Phase 5 product visibility controls

### Date

2026-12-27

### Changes

- Added an `UNAVAILABLE` product status for problematic products.
- Admins can hide/unpublish products with the publication control, restore
  eligible products, and mark products unavailable without deleting records.
- Added database constraints and public RLS checks so unavailable products,
  images, and Storage objects are not publicly readable.
- Kept public submission safeguards and automatic publication after validation.
- Documented that live migration history is empty although Phase 3 product
  tables exist; the migration baseline must be reconciled before applying the
  chain.

### Files Modified

- `types/product.ts`
- `lib/validation/product.ts`
- `lib/products.ts`
- `components/admin/product-editor.tsx`
- `components/ui/status-badge.tsx`
- `app/admin/(panel)/page.tsx`
- `supabase/migrations/20261227143600_add_unavailable_product_status.sql`
- `supabase/migrations/20261227143700_product_visibility_rls.sql`
- `README.md`
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/DEVELOPMENT_LOG.md`

### Tests

- `npm run lint` - passed.
- `npx tsc --noEmit` - passed after rerunning following a concurrent build.
- `npm run build` - passed.
- `git diff --check` - passed.
- Supabase schema and migration history inspected read-only; no SQL executed.

### Notes

- Live product tables have RLS enabled, but the read-only connector does not
  expose policy definitions without SQL. Local migration policies were reviewed.
- The live migration list is empty although the Phase 3 product tables exist;
  reconcile migration history before applying the migration chain.
- Supabase security advisor reported an existing exposed `public.rls_auto_enable()`
  SECURITY DEFINER function and disabled leaked-password protection; these are
  unrelated to this feature and were not changed.
- Existing product data is retained when hidden or marked unavailable.
