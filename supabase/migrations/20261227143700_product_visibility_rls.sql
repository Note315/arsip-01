do $preflight$
begin
  if pg_catalog.to_regclass('public.products') is null
    or pg_catalog.to_regclass('public.product_images') is null
  then
    raise exception
      'Product visibility migration requires the Phase 3 product tables.';
  end if;

  if not exists (
    select 1
    from pg_catalog.pg_attribute
    where attrelid = pg_catalog.to_regclass('public.products')
      and attname = 'review_status'
      and not attisdropped
  ) then
    raise exception
      'Product visibility migration requires the Phase 5 review_status column.';
  end if;

  if not exists (
    select 1
    from pg_catalog.pg_enum as enum_value
    join pg_catalog.pg_type as enum_type
      on enum_type.oid = enum_value.enumtypid
    join pg_catalog.pg_namespace as enum_schema
      on enum_schema.oid = enum_type.typnamespace
    where enum_schema.nspname = 'public'
      and enum_type.typname = 'product_status'
      and enum_value.enumlabel = 'UNAVAILABLE'
  ) then
    raise exception
      'Product visibility migration requires the UNAVAILABLE product status.';
  end if;
end;
$preflight$;

alter table public.products
  drop constraint if exists products_unavailable_must_be_unpublished;

alter table public.products
  add constraint products_unavailable_must_be_unpublished
  check (status <> 'UNAVAILABLE' or not published);

drop policy if exists "Public can read published products" on public.products;
create policy "Public can read published products"
  on public.products
  for select
  to anon, authenticated
  using (
    published
    and review_status = 'APPROVED'
    and status <> 'UNAVAILABLE'
  );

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
        and products.status <> 'UNAVAILABLE'
    )
  );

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
        and products.status <> 'UNAVAILABLE'
    )
  );
