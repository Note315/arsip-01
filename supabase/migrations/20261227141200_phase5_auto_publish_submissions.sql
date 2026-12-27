do $preflight$
begin
  if pg_catalog.to_regclass('public.product_submission_drafts') is null
    or pg_catalog.to_regclass('public.product_submission_uploads') is null
    or pg_catalog.to_regclass('public.product_submission_contacts') is null
  then
    raise exception
      'Phase 5 auto-publish migration requires the public submission schema.';
  end if;

  if not exists (
    select 1
    from pg_catalog.pg_attribute
    where attrelid = pg_catalog.to_regclass('public.products')
      and attname = 'review_status'
      and not attisdropped
  ) then
    raise exception
      'Phase 5 auto-publish migration requires public.products.review_status.';
  end if;

  if pg_catalog.to_regprocedure(
    'public.finalize_product_submission(uuid,text,text)'
  ) is null then
    raise exception
      'Phase 5 auto-publish migration requires the Phase 5 finalization function.';
  end if;
end;
$preflight$;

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
    true,
    'APPROVED'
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
