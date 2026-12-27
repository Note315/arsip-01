import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/config";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return Response.json(
      { error: "Scheduled cleanup is not configured." },
      { status: 503 },
    );
  }

  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = createSupabaseServiceClient();
  const { data: drafts, error: draftsError } = await supabase
    .from("product_submission_drafts")
    .select("id")
    .lte("expires_at", new Date().toISOString())
    .order("expires_at", { ascending: true })
    .limit(100);

  if (draftsError) {
    console.error("Failed to find expired product submission drafts.", draftsError);
    return Response.json(
      { error: "Expired submission cleanup failed." },
      { status: 500 },
    );
  }

  if (drafts.length > 0) {
    const draftIds = drafts.map((draft) => draft.id);
    const { data: uploads, error: uploadsError } = await supabase
      .from("product_submission_uploads")
      .select("storage_path")
      .in("draft_id", draftIds);

    if (uploadsError) {
      console.error("Failed to load expired product submission photos.", uploadsError);
      return Response.json(
        { error: "Expired submission cleanup failed." },
        { status: 500 },
      );
    }

    const paths = uploads.map((upload) => upload.storage_path);
    for (let index = 0; index < paths.length; index += 100) {
      const { error: removeError } = await supabase.storage
        .from(PRODUCT_IMAGES_BUCKET)
        .remove(paths.slice(index, index + 100));

      if (removeError) {
        console.error("Failed to remove expired product submission photos.", removeError);
        return Response.json(
          { error: "Expired submission cleanup failed." },
          { status: 500 },
        );
      }
    }

    const { error: deleteDraftsError } = await supabase
      .from("product_submission_drafts")
      .delete()
      .in("id", draftIds);

    if (deleteDraftsError) {
      console.error("Failed to remove expired product submission drafts.", deleteDraftsError);
      return Response.json(
        { error: "Expired submission cleanup failed." },
        { status: 500 },
      );
    }
  }

  const retainedSince = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const { error: rateLimitCleanupError } = await supabase
    .from("product_submission_rate_limits")
    .delete()
    .lt("updated_at", retainedSince);

  if (rateLimitCleanupError) {
    console.error("Failed to remove stale product submission rate limits.", rateLimitCleanupError);
    return Response.json(
      { error: "Submission rate-limit cleanup failed." },
      { status: 500 },
    );
  }

  return Response.json({ removedDrafts: drafts.length });
}
