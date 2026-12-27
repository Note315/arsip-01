import "server-only";

import {
  MAX_PRODUCT_IMAGE_SIZE_BYTES,
  PRODUCT_IMAGE_MIME_TYPES,
} from "@/lib/supabase/config";

export class SubmissionImageValidationError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export function getVerifiedImageType(bytes: Uint8Array) {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg";
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

export function validateSubmissionImage(
  bytes: Uint8Array,
  declaredContentType: string,
) {
  if (bytes.length === 0 || bytes.length > MAX_PRODUCT_IMAGE_SIZE_BYTES) {
    throw new SubmissionImageValidationError(
      "Ukuran foto maksimal 5 MB.",
      413,
    );
  }

  if (!PRODUCT_IMAGE_MIME_TYPES.some((type) => type === declaredContentType)) {
    throw new SubmissionImageValidationError(
      "Foto harus berformat JPEG, PNG, atau WebP.",
      415,
    );
  }

  if (getVerifiedImageType(bytes) !== declaredContentType) {
    throw new SubmissionImageValidationError(
      "Isi foto tidak sesuai dengan tipe file yang dikirim.",
      415,
    );
  }
}
