do $preflight$
begin
  if pg_catalog.to_regtype('public.product_status') is null then
    raise exception
      'Visibility migration requires the Phase 3 product_status type.';
  end if;
end;
$preflight$;

alter type public.product_status
  add value if not exists 'UNAVAILABLE';
