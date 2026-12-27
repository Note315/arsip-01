import { randomUUID } from "node:crypto";
import { Buffer } from "node:buffer";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import {
  MAX_PRODUCT_IMAGE_SIZE_BYTES,
  MAX_PRODUCT_SUBMISSION_PHOTOS,
  PRODUCT_IMAGES_BUCKET,
} from "@/lib/supabase/config";
import {
  SubmissionImageValidationError,
  validateSubmissionImage,
} from "@/lib/submissions/images";
import {
  getRateLimitIpHash,
  getRequestHostname,
  hashSubmissionToken,
  SubmissionRequestError,
} from "@/lib/submissions/security";

async function readBoundedBody(request: Request) {
  const rawLength = request.headers.get("content-length");
  if (rawLength && Number(rawLength) > MAX_PRODUCT_IMAGE_SIZE_BYTES) {
    throw new SubmissionRequestError("Ukuran foto maksimal 5 MB.", 413);
  }

  if (!request.body) {
    throw new SubmissionRequestError("Foto tidak ditemukan.", 400);
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalLength = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      totalLength += value.byteLength;
      if (totalLength > MAX_PRODUCT_IMAGE_SIZE_BYTES) {
        await reader.cancel();
        throw new SubmissionRequestError("Ukuran foto maksimal 5 MB.", 413);
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  return Buffer.concat(chunks, totalLength);
}

export async function PUT(request: Request) {
  try {
    getRequestHostname(request.headers);
    const ipHash = getRateLimitIpHash(request.headers);
    const draftId = request.headers.get("x-submission-draft") ?? "";
    const rawToken = request.headers.get("x-submission-token") ?? "";
    const rawSlot = request.headers.get("x-submission-slot") ?? "";
    const slot = Number(rawSlot);

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        draftId,
      ) ||
      !/^[0-9a-f]{64}$/.test(rawToken) ||
      !/^(0|[1-9]\d*)$/.test(rawSlot) ||
      !Number.isInteger(slot) ||
      slot < 0 ||
      slot >= MAX_PRODUCT_SUBMISSION_PHOTOS
    ) {
      throw new SubmissionRequestError("Sesi unggah tidak valid.", 400);
    }

    const contentType = request.headers
      .get("content-type")
      ?.split(";")[0]
      .trim()
      .toLowerCase();
    if (!contentType) {
      throw new SubmissionRequestError("Tipe foto tidak valid.", 415);
    }

    const supabase = createSupabaseServiceClient();
    const { data: draft, error: draftError } = await supabase
      .from("product_submission_drafts")
      .select("product_id, expected_photo_count")
      .eq("id", draftId)
      .eq("token_hash", hashSubmissionToken(rawToken))
      .eq("ip_hash", ipHash)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();

    if (draftError) {
      throw new Error("Unable to verify the photo upload session.", {
        cause: draftError,
      });
    }

    if (!draft || slot >= draft.expected_photo_count) {
      throw new SubmissionRequestError("Sesi unggah tidak valid atau telah berakhir.", 401);
    }

    const bytes = await readBoundedBody(request);
    validateSubmissionImage(bytes, contentType);

    const { data: existingSlot, error: slotLookupError } = await supabase
      .from("product_submission_uploads")
      .select("slot")
      .eq("draft_id", draftId)
      .eq("slot", slot)
      .maybeSingle();

    if (slotLookupError) {
      throw new Error("Unable to check the uploaded photo slot.", {
        cause: slotLookupError,
      });
    }

    if (existingSlot) {
      throw new SubmissionRequestError("Foto ini sudah pernah diunggah.", 409);
    }

    const extension =
      contentType === "image/jpeg"
        ? "jpg"
        : contentType === "image/png"
          ? "png"
          : "webp";
    const storagePath = `${draft.product_id}/${randomUUID()}.${extension}`;
    const { error: slotInsertError } = await supabase
      .from("product_submission_uploads")
      .insert({
        draft_id: draftId,
        slot,
        storage_path: storagePath,
        content_type: contentType,
      });

    if (slotInsertError) {
      throw new Error("Unable to reserve the photo upload slot.", {
        cause: slotInsertError,
      });
    }

    const { error: uploadError } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .upload(storagePath, bytes, {
        contentType,
        upsert: false,
      });

    if (uploadError) {
      const { error: cleanupError } = await supabase
        .from("product_submission_uploads")
        .delete()
        .eq("draft_id", draftId)
        .eq("slot", slot);

      if (cleanupError) {
        throw new Error("Photo upload and its temporary record cleanup failed.", {
          cause: cleanupError,
        });
      }

      throw new Error("Unable to store the submitted photo.", {
        cause: uploadError,
      });
    }

    const { error: markUploadedError } = await supabase
      .from("product_submission_uploads")
      .update({ uploaded_at: new Date().toISOString() })
      .eq("draft_id", draftId)
      .eq("slot", slot);

    if (markUploadedError) {
      const { error: removeError } = await supabase.storage
        .from(PRODUCT_IMAGES_BUCKET)
        .remove([storagePath]);
      if (removeError) {
        throw new Error("Photo status update failed and the uploaded file could not be removed.", {
          cause: removeError,
        });
      }

      throw new Error("Unable to finalize the photo upload.", {
        cause: markUploadedError,
      });
    }

    return Response.json({ ok: true, slot });
  } catch (error) {
    if (error instanceof SubmissionRequestError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    if (error instanceof SubmissionImageValidationError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    console.error("Product submission photo upload failed.", error);
    return Response.json(
      { error: "Foto gagal diunggah. Silakan coba lagi." },
      { status: 500 },
    );
  }
}
