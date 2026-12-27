insert into public.products (
  title,
  price,
  original_price,
  category,
  condition_grade,
  description,
  location,
  status,
  published
)
select
  sample.title,
  sample.price,
  sample.original_price,
  sample.category,
  sample.condition_grade,
  sample.description,
  sample.location,
  sample.status,
  false
from (
  values
  (
    'Sony A6000 Mirrorless Kit 16-50mm Silver',
    4650000::numeric,
    7200000::numeric,
    'CAMERA',
    'GOOD'::public.product_condition,
    'Sample product from the PRD. Verify details before publishing.',
    'Lamongan, Indonesia',
    'AVAILABLE'::public.product_status
  ),
  (
    'Keychron K2 V2 Mechanical Keyboard',
    850000::numeric,
    null::numeric,
    'ELECTRONICS',
    'LIKE NEW'::public.product_condition,
    'Sample product from the PRD. Verify details before publishing.',
    'Lamongan, Indonesia',
    'BOOKED'::public.product_status
  ),
  (
    'Nike Air Force 1 White',
    550000::numeric,
    null::numeric,
    'FASHION',
    'GOOD'::public.product_condition,
    'Sample product from the PRD. Verify details before publishing.',
    'Lamongan, Indonesia',
    'SOLD'::public.product_status
  ),
  (
    'Canon EF 50mm f/1.8 STM',
    1150000::numeric,
    null::numeric,
    'CAMERA',
    'FAIR'::public.product_condition,
    'Sample product from the PRD. Verify details before publishing.',
    'Lamongan, Indonesia',
    'AVAILABLE'::public.product_status
  )
) as sample(
  title,
  price,
  original_price,
  category,
  condition_grade,
  description,
  location,
  status
)
where not exists (
  select 1
  from public.products as existing
  where existing.title = sample.title
);
