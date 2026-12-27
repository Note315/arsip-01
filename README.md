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
2. Apply `supabase/migrations/20261227083900_phase3_product_catalog.sql` in the
   Supabase SQL Editor.
3. Optionally run `supabase/seed.sql` to add the PRD's sample products. Seed
   products are unpublished until their details and photos are verified.
4. Restart the Next.js development server after changing environment values.

The migration creates the product tables, row-level security policies, and
the private `product-images` storage bucket. Published product photos are
served with temporary signed URLs. Product changes and uploads require an
authenticated user with the trusted `app_metadata.arsip_role = "admin"` claim.
Do not use or expose a Supabase service-role key in the frontend.

Project requirements and implementation phases are documented in:

- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/DEVELOPMENT_LOG.md`
