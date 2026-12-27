"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createAuthenticatedSupabaseClient } from "@/lib/supabase/server-auth";
import type { AdminLoginState } from "@/lib/admin/types";

const AdminLoginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export async function loginAdminAction(
  _previousState: AdminLoginState,
  formData: FormData,
): Promise<AdminLoginState> {
  const credentials = AdminLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!credentials.success) {
    return { error: "Masukkan email dan kata sandi yang valid." };
  }

  const supabase = await createAuthenticatedSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword(
    credentials.data,
  );

  if (error) {
    return { error: "Email atau kata sandi tidak cocok." };
  }

  if (data.user.app_metadata.arsip_role !== "admin") {
    const { error: signOutError } = await supabase.auth.signOut();

    if (signOutError) {
      throw new Error("Unable to end a non-admin Supabase session.", {
        cause: signOutError,
      });
    }

    return { error: "Akun ini tidak memiliki akses administrator." };
  }

  redirect("/admin");
}

export async function logoutAdminAction() {
  const supabase = await createAuthenticatedSupabaseClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error("Unable to end the administrator session.", {
      cause: error,
    });
  }

  redirect("/admin/login");
}
