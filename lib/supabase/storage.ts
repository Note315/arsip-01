"use client";

import { z } from "zod";
import {
  MAX_PRODUCT_IMAGE_SIZE_BYTES,
  PRODUCT_IMAGES_BUCKET,
  PRODUCT_IMAGE_MIME_TYPES,
} from "@/lib/supabase/config";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

const ProductImageFileSchema = z
  .instanceof(File)
  .refine((file) => file.size > 0, "Image file cannot be empty.")
  .refine(
    (file) => file.size <= MAX_PRODUCT_IMAGE_SIZE_BYTES,
    "Product images must be 5 MB or smaller.",
  )
  .refine(
    (file) =>
      PRODUCT_IMAGE_MIME_TYPES.some((mimeType) => mimeType === file.type),
    "Product images must be JPEG, PNG, or WebP.",
  );

const extensionByMimeType: Record<(typeof PRODUCT_IMAGE_MIME_TYPES)[number], string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function uploadProductImage(
  productId: string,
  inputFile: File,
): Promise<string> {
  const validatedProductId = z.string().uuid().parse(productId);
  const file = ProductImageFileSchema.parse(inputFile);
  const mimeType = z.enum(PRODUCT_IMAGE_MIME_TYPES).parse(file.type);
  const extension = extensionByMimeType[mimeType];
  const storagePath = `${validatedProductId}/${crypto.randomUUID()}.${extension}`;
  const supabase = createSupabaseBrowserClient();
  const { error } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(storagePath, file, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) {
    throw new Error("Failed to upload product image.", { cause: error });
  }

  return storagePath;
}
