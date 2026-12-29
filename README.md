# ARSIP.01

ARSIP.01 is a curated secondhand marketplace for Lamongan, Indonesia.

## Development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Validation

```bash
npm run lint
npm run build
```

## Supabase setup

1. Copy `.env.example` to `.env.local` and set the Supabase project URL and
   publishable key.
2. Apply the migration files in timestamp order. Apply the Phase 3 catalog
   migration, then the Phase 4 Storage read migration if it has not already
   been applied, then
   `supabase/migrations/20261227122100_phase5_public_product_submissions.sql`
   followed by
   `supabase/migrations/20261227141200_phase5_auto_publish_submissions.sql`
   and the two product visibility migrations
   `supabase/migrations/20261227143600_add_unavailable_product_status.sql` and
   `supabase/migrations/20261227143700_product_visibility_rls.sql`
   before enabling public product submissions.
4. Configure the Turnstile site key and server-only secrets in `.env.local`.
   Generate independent random values for `SUBMISSION_RATE_LIMIT_SECRET` and
   `CRON_SECRET`; the rate-limit secret must be at least 32 characters.
   `SUPABASE_SERVICE_ROLE_KEY` and `TURNSTILE_SECRET_KEY` must never be exposed
   to the browser or committed.
5. Optionally run `supabase/seed.sql` to add the PRD's sample products
   (published, with the sample images stored under `seed-images/` in the
   `product-images` Storage bucket). Review the details before relying on
   them in production.
6. Restart the Next.js development server after changing environment values.

Public submissions use Cloudflare Turnstile, server-side image validation, and
database-backed IP rate limits. Production deployments must provide client IP
headers from a trusted proxy that replaces incoming forwarded-IP values, and
must schedule `/api/cron/submission-cleanup` daily with the configured
`CRON_SECRET`. Vercel deployments use the included `vercel.json` schedule,
which requires a plan that supports daily cron execution; other deployments
can configure an equivalent trusted scheduler.

Submissions that pass server validation and security checks are published to
the catalog immediately; admin approval is not required.

When applying migrations to a database that already contains product tables,
reconcile its migration history first. Do not rerun the initial create-table
migrations blindly.

The Phase 3 migration creates the product tables, row-level security policies,
and private `product-images` storage bucket. Published product photos are
served with temporary signed URLs. Admin product changes and Storage
management require an authenticated user with the trusted
`app_metadata.arsip_role = "admin"` claim. Public submissions are validated and
uploaded only through server-side handlers. Do not use or expose a Supabase
service-role key in the frontend.

Project requirements and implementation phases are documented in:

- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/DEVELOPMENT_LOG.md`
