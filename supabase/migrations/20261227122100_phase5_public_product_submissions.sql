do $preflight$
declare
  products_table oid := pg_catalog.to_regclass('public.products')::oid;
  slug_attribute smallint;
  reference_attribute smallint;
begin
  if products_table is null then
    raise exception
      'Phase 5 preflight failed: public.products is missing; apply the Phase 3 migration first.';
  end if;

  select attnum
  into slug_attribute
  from pg_catalog.pg_attribute
  where attrelid = products_table
    and attname = 'slug'
    and not attisdropped;

  if slug_attribute is null then
    raise exception
      'Phase 5 preflight failed: public.products.slug is missing; apply the Phase 3 migration first.';
  end if;

  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conrelid = products_table
      and contype = 'u'
      and convalidated
      and conkey = array[slug_attribute]::smallint[]
  ) then
    raise exception
      'Phase 5 preflight failed: public.products.slug must have a validated single-column UNIQUE constraint.';
  end if;

  select attnum
  into reference_attribute
  from pg_catalog.pg_attribute
  where attrelid = products_table
    and attname = 'reference'
    and not attisdropped;

  if reference_attribute is null then
    raise exception
      'Phase 5 preflight failed: public.products.reference is missing; apply the Phase 3 migration first.';
  end if;

  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conrelid = products_table
      and contype = 'u'
      and convalidated
      and conkey = array[reference_attribute]::smallint[]
  ) then
    raise exception
      'Phase 5 preflight failed: public.products.reference must have a validated single-column UNIQUE constraint.';
  end if;
end;
$preflight$;

create type public.product_review_status as enum (
  'PENDING',
  'APPROVED',
  'REJECTED'
);

alter table public.products
  add column review_status public.product_review_status not null default 'APPROVED',
  add constraint products_published_review_status_check
    check (not published or review_status = 'APPROVED');

create or replace function public.keep_review_changes_unpublished()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.review_status is distinct from old.review_status then
    new.published := false;
  end if;

  return new;
end;
$$;

create trigger products_keep_review_changes_unpublished
before update of review_status on public.products
for each row execute function public.keep_review_changes_unpublished();

create sequence public.product_reference_seq;

do $$
declare
  highest_reference bigint;
  current_value bigint;
  sequence_called boolean;
begin
  select coalesce(max(substring(reference from 5)::bigint), 0)
  into highest_reference
  from public.products
  where reference ~ '^ARS-[0-9]+$';

  select last_value, is_called
  into current_value, sequence_called
  from public.product_reference_seq;

  if (not sequence_called and current_value <= highest_reference)
    or (sequence_called and current_value < highest_reference)
  then
    perform setval(
      'public.product_reference_seq'::regclass,
      greatest(highest_reference + 1, 1),
      false
    );
  end if;
end;
$$;

create or replace function public.generate_product_identifiers()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base_slug text;
  candidate_slug text;
  suffix integer := 1;
  suffix_text text;
begin
  if tg_op = 'UPDATE' then
    new.slug := old.slug;
    new.reference := old.reference;
    return new;
  end if;

  base_slug := pg_catalog.btrim(
    pg_catalog.regexp_replace(pg_catalog.lower(new.title), '[^a-z0-9]+', '-', 'g'),
    '-'
  );

  if base_slug = '' then
    base_slug := 'product';
  end if;

  base_slug := pg_catalog.left(base_slug, 160);
  candidate_slug := base_slug;

  loop
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtext(candidate_slug)
    );

    exit when not exists (
      select 1
      from public.products
      where slug = candidate_slug
    );

    suffix := suffix + 1;
    suffix_text := '-' || suffix::text;
    candidate_slug := pg_catalog.left(
      base_slug,
      160 - pg_catalog.length(suffix_text)
    ) || suffix_text;
  end loop;

  new.slug := candidate_slug;
  new.reference := 'ARS-' || pg_catalog.lpad(
    pg_catalog.nextval('public.product_reference_seq'::regclass)::text,
    3,
    '0'
  );

  return new;
end;
$$;

create trigger products_generate_identifiers
before insert or update of slug, reference on public.products
for each row execute function public.generate_product_identifiers();

grant usage on sequence public.product_reference_seq to service_role;

create table public.product_submission_contacts (
  product_id uuid primary key references public.products (id) on delete cascade,
  submitter_name text not null check (char_length(trim(submitter_name)) between 2 and 120),
  whatsapp_number text not null check (char_length(trim(whatsapp_number)) between 6 and 32),
  email text check (email is null or char_length(trim(email)) <= 320),
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users (id) on delete set null
);

alter table public.product_submission_contacts enable row level security;
revoke all on public.product_submission_contacts from anon, authenticated;
grant select, update on public.product_submission_contacts to authenticated;
grant all on public.product_submission_contacts to service_role;

create policy "ARSIP admins can review product submitter contacts"
  on public.product_submission_contacts
  for select
  to authenticated
  using (public.is_arsip_admin());

create policy "ARSIP admins can update product submission review metadata"
  on public.product_submission_contacts
  for update
  to authenticated
  using (public.is_arsip_admin())
  with check (public.is_arsip_admin());

create or replace function public.review_product_submission(
  p_product_id uuid,
  p_review_status public.product_review_status
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not coalesce(public.is_arsip_admin(), false) then
    raise exception 'Admin authorization is required.';
  end if;

  if p_review_status is null
    or p_review_status not in ('APPROVED', 'REJECTED')
  then
    raise exception 'A submission can only be approved or rejected.';
  end if;

  update public.products
  set
    review_status = p_review_status,
    published = false
  where id = p_product_id
    and review_status = 'PENDING';

  if not found then
    raise exception 'Pending product submission not found.';
  end if;

  update public.product_submission_contacts
  set
    reviewed_at = pg_catalog.clock_timestamp(),
    reviewed_by = auth.uid()
  where product_id = p_product_id;

  if not found then
    raise exception 'Product submitter contact record not found.';
  end if;
end;
$$;

revoke all on function public.review_product_submission(
  uuid,
  public.product_review_status
) from public, anon;
grant execute on function public.review_product_submission(
  uuid,
  public.product_review_status
) to authenticated;

create table public.product_submission_rate_limits (
  ip_hash text primary key check (ip_hash ~ '^[0-9a-f]{64}$'),
  hour_window timestamptz not null,
  hour_count integer not null check (hour_count >= 0),
  day_window timestamptz not null,
  day_count integer not null check (day_count >= 0),
  updated_at timestamptz not null default now()
);

create index product_submission_rate_limits_updated_at_idx
  on public.product_submission_rate_limits (updated_at);

alter table public.product_submission_rate_limits enable row level security;
revoke all on public.product_submission_rate_limits from anon, authenticated;
grant all on public.product_submission_rate_limits to service_role;

create or replace function public.consume_product_submission_rate_limit(
  p_ip_hash text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := pg_catalog.clock_timestamp();
  current_hour timestamptz;
  current_day timestamptz;
  resulting_hour_count integer;
  resulting_day_count integer;
begin
  if p_ip_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid rate-limit key.';
  end if;

  current_hour := pg_catalog.date_trunc('hour', v_now);
  current_day := pg_catalog.date_trunc('day', v_now);

  insert into public.product_submission_rate_limits (
    ip_hash,
    hour_window,
    hour_count,
    day_window,
    day_count,
    updated_at
  )
  values (p_ip_hash, current_hour, 1, current_day, 1, v_now)
  on conflict (ip_hash) do update
  set
    hour_count = case
      when product_submission_rate_limits.hour_window < excluded.hour_window then 1
      else product_submission_rate_limits.hour_count + 1
    end,
    hour_window = excluded.hour_window,
    day_count = case
      when product_submission_rate_limits.day_window < excluded.day_window then 1
      else product_submission_rate_limits.day_count + 1
    end,
    day_window = excluded.day_window,
    updated_at = excluded.updated_at
  returning hour_count, day_count
  into resulting_hour_count, resulting_day_count;

  return resulting_hour_count <= 3 and resulting_day_count <= 10;
end;
$$;

revoke all on function public.consume_product_submission_rate_limit(text)
  from public, anon, authenticated;
grant execute on function public.consume_product_submission_rate_limit(text)
  to service_role;

create table public.product_submission_drafts (
  id uuid primary key,
  product_id uuid not null unique,
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  ip_hash text not null check (ip_hash ~ '^[0-9a-f]{64}$'),
  title text not null check (char_length(trim(title)) between 2 and 200),
  price numeric(15, 0) not null check (price > 0),
  original_price numeric(15, 0) check (original_price is null or original_price > 0),
  category text not null check (
    category in ('CAMERA', 'ELECTRONICS', 'FASHION', 'ACCESSORIES', 'COLLECTIBLES')
  ),
  condition_grade public.product_condition not null,
  usage_duration text,
  completeness text,
  defects_note text,
  description text not null check (char_length(trim(description)) between 1 and 8000),
  location text not null check (char_length(trim(location)) between 1 and 200),
  submitter_name text not null check (char_length(trim(submitter_name)) between 2 and 120),
  whatsapp_number text not null check (char_length(trim(whatsapp_number)) between 6 and 32),
  email text check (email is null or char_length(trim(email)) <= 320),
  expected_photo_count integer not null check (expected_photo_count between 1 and 5),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index product_submission_drafts_expires_at_idx
  on public.product_submission_drafts (expires_at);

create table public.product_submission_uploads (
  draft_id uuid not null references public.product_submission_drafts (id) on delete cascade,
  slot integer not null check (slot between 0 and 4),
  storage_path text not null unique,
  content_type text not null check (
    content_type in ('image/jpeg', 'image/png', 'image/webp')
  ),
  uploaded_at timestamptz,
  primary key (draft_id, slot),
  constraint product_submission_uploads_product_path_check
      check (storage_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.](jpg|png|webp)$')
);

alter table public.product_submission_drafts enable row level security;
alter table public.product_submission_uploads enable row level security;
revoke all on public.product_submission_drafts, public.product_submission_uploads
  from anon, authenticated;
grant all on public.product_submission_drafts, public.product_submission_uploads
  to service_role;

create or replace function public.finalize_product_submission(
  p_draft_id uuid,
  p_token_hash text,
  p_ip_hash text
)
returns table (
  product_id uuid,
  slug text,
  reference text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  draft public.product_submission_drafts%rowtype;
  created_product public.products%rowtype;
  uploaded_count integer;
begin
  select *
  into draft
  from public.product_submission_drafts
  where id = p_draft_id
    and token_hash = p_token_hash
    and ip_hash = p_ip_hash
    and expires_at > pg_catalog.clock_timestamp()
  for update;

  if not found then
    raise exception 'Submission draft is invalid or expired.';
  end if;

  select count(*)::integer
  into uploaded_count
  from public.product_submission_uploads
  where draft_id = draft.id
    and uploaded_at is not null;

  if uploaded_count <> draft.expected_photo_count
    or exists (
      select 1
      from public.product_submission_uploads
      where draft_id = draft.id
        and uploaded_at is null
    )
  then
    raise exception 'Submission photos are incomplete.';
  end if;

  insert into public.products (
    id,
    title,
    price,
    original_price,
    category,
    condition_grade,
    usage_duration,
    completeness,
    defects_note,
    description,
    location,
    status,
    published,
    review_status
  )
  values (
    draft.product_id,
    draft.title,
    draft.price,
    draft.original_price,
    draft.category,
    draft.condition_grade,
    draft.usage_duration,
    draft.completeness,
    draft.defects_note,
    draft.description,
    draft.location,
    'AVAILABLE',
    false,
    'PENDING'
  )
  returning * into created_product;

  insert into public.product_submission_contacts (
    product_id,
    submitter_name,
    whatsapp_number,
    email
  )
  values (
    created_product.id,
    draft.submitter_name,
    draft.whatsapp_number,
    draft.email
  );

  insert into public.product_images (
    product_id,
    storage_path,
    alt_text,
    sort_order,
    is_primary
  )
  select
    draft.product_id,
    upload.storage_path,
    pg_catalog.left(draft.title || ' - photo ' || (upload.slot + 1)::text, 300),
    upload.slot,
    upload.slot = 0
  from public.product_submission_uploads as upload
  where upload.draft_id = draft.id
    and upload.uploaded_at is not null
  order by upload.slot;

  delete from public.product_submission_drafts
  where id = draft.id;

  return query
  select created_product.id, created_product.slug, created_product.reference;
end;
$$;

revoke all on function public.finalize_product_submission(uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.finalize_product_submission(uuid, text, text)
  to service_role;

drop policy if exists "Public can read published products" on public.products;
create policy "Public can read published products"
  on public.products
  for select
  to anon, authenticated
  using (published and review_status = 'APPROVED');

drop policy if exists "Public can read images for published products"
  on public.product_images;
create policy "Public can read images for published products"
  on public.product_images
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.products
      where products.id = product_images.product_id
        and products.published
        and products.review_status = 'APPROVED'
    )
  );

do $$
begin
  update storage.buckets
  set public = false
  where id = 'product-images';

  if not found then
    raise exception 'The product-images Storage bucket must exist before this migration.';
  end if;
end;
$$;

drop policy if exists "Public can read published product photos"
  on storage.objects;
create policy "Public can read published product photos"
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id = 'product-images'
    and exists (
      select 1
      from public.product_images
      join public.products on products.id = product_images.product_id
      where product_images.storage_path = storage.objects.name
        and products.published
        and products.review_status = 'APPROVED'
    )
  );

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'ARSIP admins can read product photos'
  ) then
    execute $policy$
      create policy "ARSIP admins can read product photos"
        on storage.objects
        for select
        to authenticated
        using (
          bucket_id = 'product-images'
          and public.is_arsip_admin()
        )
    $policy$;
  end if;
end;
$$;
