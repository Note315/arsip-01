"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  ProductSubmissionInputSchema,
  ProductIdSchema,
} from "@/lib/validation/product";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/config";
import {
  SubmissionImageValidationError,
  validateSubmissionImage,
} from "@/lib/submissions/images";
import {
  getRateLimitIpHash,
  getRequestHostname,
  hashSubmissionToken,
  SubmissionRequestError,
  verifyTurnstileToken,
} from "@/lib/submissions/security";
import type {
  SubmissionCompleteResult,
  SubmissionStartResult,
} from "@/lib/submissions/types";

export async function createProductSubmissionDraft(
  input: unknown,
): Promise<SubmissionStartResult> {
  const result = ProductSubmissionInputSchema.safeParse(input);
  if (!result.success) {
    return {
      ok: false,
      error: "Periksa kembali data dan foto yang kamu kirim.",
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  const requestHeaders = await headers();
  let hostname: string;
  let ipHash: string;
  try {
    hostname = getRequestHostname(requestHeaders);
    ipHash = getRateLimitIpHash(requestHeaders);
  } catch (error) {
    if (error instanceof SubmissionRequestError) {
      return { ok: false, error: error.message };
    }
    throw error;
  }

  const supabase = createSupabaseServiceClient();
  const { data: isAllowed, error: rateLimitError } = await supabase.rpc(
    "consume_product_submission_rate_limit",
    { p_ip_hash: ipHash },
  );

  if (rateLimitError) {
    throw new Error("Unable to verify submission limits.", {
      cause: rateLimitError,
    });
  }

  if (!isAllowed) {
    return {
      ok: false,
      error: "Batas pengajuan tercapai. Coba lagi nanti.",
    };
  }

  let challengeVerified: boolean;
  try {
    challengeVerified = await verifyTurnstileToken(
      result.data.turnstileToken,
      hostname,
    );
  } catch (error) {
    console.error("Turnstile verification request failed.", error);
    return {
      ok: false,
      error: "Verifikasi keamanan sedang tidak tersedia. Coba lagi.",
    };
  }

  if (!challengeVerified) {
    return {
      ok: false,
      error: "Verifikasi keamanan gagal. Coba lagi.",
    };
  }

  const draftId = randomUUID();
  const productId = randomUUID();
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 20 * 60 * 1000).toISOString();

  const { error: insertError } = await supabase
    .from("product_submission_drafts")
    .insert({
      id: draftId,
      product_id: productId,
      token_hash: hashSubmissionToken(token),
      ip_hash: ipHash,
      title: result.data.title,
      price: result.data.price,
      original_price: result.data.originalPrice,
      category: result.data.category,
      condition_grade: result.data.condition,
      usage_duration: result.data.usageDuration,
      completeness: result.data.completeness,
      defects_note: result.data.defectsNote,
      description: result.data.description,
      location: result.data.location,
      submitter_name: result.data.submitterName,
      whatsapp_number: result.data.whatsappNumber,
      email: result.data.email,
      expected_photo_count: result.data.photoCount,
      expires_at: expiresAt,
    });

  if (insertError) {
    throw new Error("Unable to start the product submission.", {
      cause: insertError,
    });
  }

  return { ok: true, draftId, token };
}

export async function finalizeProductSubmission(
  draftIdInput: unknown,
  tokenInput: unknown,
): Promise<SubmissionCompleteResult> {
  const draftIdResult = ProductIdSchema.safeParse(draftIdInput);
  const tokenResult = z.string().regex(/^[0-9a-f]{64}$/).safeParse(tokenInput);

  if (!draftIdResult.success || !tokenResult.success) {
    return { ok: false, error: "Sesi unggah tidak valid. Silakan mulai lagi." };
  }

  const requestHeaders = await headers();
  let ipHash: string;
  try {
    getRequestHostname(requestHeaders);
    ipHash = getRateLimitIpHash(requestHeaders);
  } catch (error) {
    if (error instanceof SubmissionRequestError) {
      return { ok: false, error: error.message };
    }
    throw error;
  }

  const tokenHash = hashSubmissionToken(tokenResult.data);
  const supabase = createSupabaseServiceClient();
  const { data: draft, error: draftError } = await supabase
    .from("product_submission_drafts")
    .select("id, product_id, expected_photo_count")
    .eq("id", draftIdResult.data)
    .eq("token_hash", tokenHash)
    .eq("ip_hash", ipHash)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();

  if (draftError) {
    throw new Error("Unable to verify the product submission.", {
      cause: draftError,
    });
  }

  if (!draft) {
    return {
      ok: false,
      error: "Sesi unggah telah berakhir. Silakan mulai lagi.",
    };
  }

  const { data: uploads, error: uploadsError } = await supabase
    .from("product_submission_uploads")
    .select("slot, storage_path, content_type, uploaded_at")
    .eq("draft_id", draft.id)
    .order("slot", { ascending: true });

  if (uploadsError) {
    throw new Error("Unable to verify uploaded product photos.", {
      cause: uploadsError,
    });
  }

  if (
    uploads.length !== draft.expected_photo_count ||
    uploads.some((upload, index) => upload.slot !== index || !upload.uploaded_at)
  ) {
    return {
      ok: false,
      error: "Belum semua foto berhasil diunggah. Silakan coba lagi.",
    };
  }

  for (const upload of uploads) {
    const { data: file, error: downloadError } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .download(upload.storage_path);

    if (downloadError) {
      throw new Error("Unable to verify an uploaded product photo.", {
        cause: downloadError,
      });
    }

    try {
      validateSubmissionImage(
        new Uint8Array(await file.arrayBuffer()),
        upload.content_type,
      );
    } catch (error) {
      if (error instanceof SubmissionImageValidationError) {
        return { ok: false, error: error.message };
      }
      throw error;
    }
  }

  const { data: submission, error: finalizeError } = await supabase.rpc(
    "finalize_product_submission",
    {
      p_draft_id: draft.id,
      p_token_hash: tokenHash,
      p_ip_hash: ipHash,
    },
  );

  if (finalizeError) {
    throw new Error("Unable to finalize the product submission.", {
      cause: finalizeError,
    });
  }

  const finalizedProduct = submission[0];
  if (!finalizedProduct) {
    throw new Error("The submission did not return a generated reference.");
  }

  revalidatePath("/admin", "layout");
  revalidatePath("/admin/submissions");

  return { ok: true, reference: finalizedProduct.reference };
}

export async function cancelProductSubmissionDraft(
  draftIdInput: unknown,
  tokenInput: unknown,
) {
  const draftIdResult = ProductIdSchema.safeParse(draftIdInput);
  const tokenResult = z.string().regex(/^[0-9a-f]{64}$/).safeParse(tokenInput);

  if (!draftIdResult.success || !tokenResult.success) {
    return { ok: false as const };
  }

  const requestHeaders = await headers();
  let ipHash: string;
  try {
    getRequestHostname(requestHeaders);
    ipHash = getRateLimitIpHash(requestHeaders);
  } catch (error) {
    if (error instanceof SubmissionRequestError) {
      return { ok: false as const };
    }
    throw error;
  }

  const supabase = createSupabaseServiceClient();
  const tokenHash = hashSubmissionToken(tokenResult.data);
  const { data: draft, error: draftError } = await supabase
    .from("product_submission_drafts")
    .select("id")
    .eq("id", draftIdResult.data)
    .eq("token_hash", tokenHash)
    .eq("ip_hash", ipHash)
    .maybeSingle();

  if (draftError) {
    throw new Error("Unable to verify the temporary submission.", {
      cause: draftError,
    });
  }

  if (!draft) {
    return { ok: false as const };
  }

  const { data: uploads, error: lookupError } = await supabase
    .from("product_submission_uploads")
    .select("storage_path")
    .eq("draft_id", draft.id);

  if (lookupError) {
    throw new Error("Unable to load temporary submission photos.", {
      cause: lookupError,
    });
  }

  const paths = uploads.map((upload) => upload.storage_path);
  if (paths.length > 0) {
    const { error: removeError } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .remove(paths);

    if (removeError) {
      throw new Error("Unable to remove temporary submission photos.", {
        cause: removeError,
      });
    }
  }

  const { error: deleteError } = await supabase
    .from("product_submission_drafts")
    .delete()
    .eq("id", draft.id);

  if (deleteError) {
    throw new Error("Unable to remove the temporary product submission.", {
      cause: deleteError,
    });
  }

  return { ok: true as const };
}
