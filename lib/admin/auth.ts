import "server-only";

import { redirect } from "next/navigation";
import { createAuthenticatedSupabaseClient } from "@/lib/supabase/server-auth";

export async function getAdminContext() {
  const supabase = await createAuthenticatedSupabaseClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    if (error.name === "AuthSessionMissingError") {
      return null;
    }

    throw new Error("Unable to verify the current Supabase user.", {
      cause: error,
    });
  }

  if (!data.user || data.user.app_metadata.arsip_role !== "admin") {
    return null;
  }

  return { supabase, user: data.user };
}

export async function requireAdmin() {
  const context = await getAdminContext();

  if (!context) {
    throw new Error("An authenticated ARSIP.01 administrator is required.");
  }

  return context;
}

export async function requireAdminPage() {
  const context = await getAdminContext();

  if (!context) {
    redirect("/admin/login?error=unauthorized");
  }

  return context;
}
