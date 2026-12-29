type SupabaseError = {
  code: string;
  message: string;
};

function findSupabaseError(error: unknown): SupabaseError | undefined {
  if (!error || typeof error !== "object") return undefined;

  if ("cause" in error) {
    const causedError = findSupabaseError(error.cause);
    if (causedError) return causedError;
  }

  if (
    "code" in error &&
    typeof error.code === "string" &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return { code: error.code, message: error.message };
  }

  return undefined;
}

export function getAdminActionErrorMessage(
  error: unknown,
  fallback: string,
): string {
  const supabaseError = findSupabaseError(error);
  if (supabaseError) {
    return `${supabaseError.message} (kode ${supabaseError.code})`;
  }

  return error instanceof Error ? error.message : fallback;
}
