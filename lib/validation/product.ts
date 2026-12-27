import { z } from "zod";

export const ProductInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  reference: z.string().trim().min(3).max(64).regex(/^[A-Z0-9-]+$/),
  title: z.string().trim().min(2).max(200),
  price: z.number().int().positive().max(999_999_999_999_999),
  originalPrice: z
    .number()
    .int()
    .positive()
    .max(999_999_999_999_999)
    .nullable(),
  category: z.enum([
    "CAMERA",
    "ELECTRONICS",
    "FASHION",
    "ACCESSORIES",
    "COLLECTIBLES",
  ]),
  condition: z.enum(["LIKE NEW", "EXCELLENT", "GOOD", "FAIR"]),
  usageDuration: z.string().trim().max(160).nullable(),
  completeness: z.string().trim().max(2000).nullable(),
  defectsNote: z.string().trim().max(4000).nullable(),
  description: z.string().trim().min(1).max(8000),
  location: z.string().trim().min(1).max(200),
  status: z.enum(["AVAILABLE", "BOOKED", "SOLD"]),
  published: z.boolean().default(false),
});

export const ProductImageInputSchema = z
  .object({
    productId: z.string().uuid(),
    storagePath: z.string().trim().min(1).max(512),
    altText: z.string().trim().min(1).max(300),
    sortOrder: z.number().int().min(0).max(1000).default(0),
    isPrimary: z.boolean().default(false),
    defectLabel: z.string().trim().max(120).nullable().default(null),
  })
  .refine(
    ({ productId, storagePath }) =>
      storagePath.startsWith(`${productId}/`) &&
      /^[0-9a-f-]+\.(jpg|png|webp)$/i.test(storagePath.slice(productId.length + 1)),
    {
      message: "Image paths must be uniquely named files inside the product folder.",
      path: ["storagePath"],
    },
  );

export const ProductIdSchema = z.string().uuid();
export const ProductImageIdSchema = z.string().uuid();

export type ProductInput = z.infer<typeof ProductInputSchema>;
export type ProductImageInput = z.infer<typeof ProductImageInputSchema>;
