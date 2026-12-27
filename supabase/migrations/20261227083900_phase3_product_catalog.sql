create type public.product_condition as enum (
  'LIKE NEW',
  'EXCELLENT',
  'GOOD',
  'FAIR'
);

create type public.product_status as enum (
  'AVAILABLE',
  'BOOKED',
  'SOLD'
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  reference text not null unique check (reference ~ '^[A-Z0-9-]{3,64}$'),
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
  status public.product_status not null default 'AVAILABLE',
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  storage_path text not null unique check (char_length(trim(storage_path)) between 1 and 512),
  alt_text text not null check (char_length(trim(alt_text)) between 1 and 300),
  sort_order integer not null default 0 check (sort_order >= 0),
  is_primary boolean not null default false,
  defect_label text check (defect_label is null or char_length(defect_label) <= 120),
  created_at timestamptz not null default now()
);

create unique index product_images_one_primary_per_product
  on public.product_images (product_id)
  where is_primary;

create index products_published_created_at_idx
  on public.products (created_at desc)
  where published;

create index products_published_status_idx
  on public.products (status)
  where published;

create index product_images_product_order_idx
  on public.product_images (product_id, sort_order);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create or replace function public.is_arsip_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(
    (select auth.jwt() -> 'app_metadata' ->> 'arsip_role') = 'admin',
    false
  );
$$;

grant execute on function public.is_arsip_admin() to authenticated;

alter table public.products enable row level security;
alter table public.product_images enable row level security;

grant select on public.products, public.product_images to anon, authenticated;
grant insert, update, delete on public.products, public.product_images to authenticated;

create policy "Public can read published products"
  on public.products
  for select
  to anon, authenticated
  using (published);

create policy "ARSIP admins can manage products"
  on public.products
  for all
  to authenticated
  using (public.is_arsip_admin())
  with check (public.is_arsip_admin());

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
    )
  );

create policy "ARSIP admins can manage product images"
  on public.product_images
  for all
  to authenticated
  using (public.is_arsip_admin())
  with check (public.is_arsip_admin());

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'product-images',
  'product-images',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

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
    )
  );

create policy "ARSIP admins can upload product photos"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'product-images'
    and public.is_arsip_admin()
  );

create policy "ARSIP admins can update product photos"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'product-images'
    and public.is_arsip_admin()
  )
  with check (
    bucket_id = 'product-images'
    and public.is_arsip_admin()
  );

create policy "ARSIP admins can delete product photos"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'product-images'
    and public.is_arsip_admin()
  );
