create policy "ARSIP admins can read product photos"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'product-images'
    and public.is_arsip_admin()
  );
