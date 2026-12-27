insert into public.products (
  slug,
  reference,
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
values
  (
    'sony-a6000-mirrorless-kit-16-50mm-silver',
    'ARS-A6000-001',
    'Sony A6000 Mirrorless Kit 16-50mm Silver',
    4650000,
    7200000,
    'CAMERA',
    'GOOD',
    'Sample product from the PRD. Verify details before publishing.',
    'Lamongan, Indonesia',
    'AVAILABLE',
    false
  ),
  (
    'keychron-k2-v2-mechanical-keyboard',
    'ARS-K2V2-002',
    'Keychron K2 V2 Mechanical Keyboard',
    850000,
    null,
    'ELECTRONICS',
    'LIKE NEW',
    'Sample product from the PRD. Verify details before publishing.',
    'Lamongan, Indonesia',
    'BOOKED',
    false
  ),
  (
    'nike-air-force-1-white',
    'ARS-AF1-003',
    'Nike Air Force 1 White',
    550000,
    null,
    'FASHION',
    'GOOD',
    'Sample product from the PRD. Verify details before publishing.',
    'Lamongan, Indonesia',
    'SOLD',
    false
  ),
  (
    'canon-ef-50mm-f-18-stm',
    'ARS-EF50-004',
    'Canon EF 50mm f/1.8 STM',
    1150000,
    null,
    'CAMERA',
    'FAIR',
    'Sample product from the PRD. Verify details before publishing.',
    'Lamongan, Indonesia',
    'AVAILABLE',
    false
  )
on conflict (slug) do nothing;
