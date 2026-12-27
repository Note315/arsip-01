"use client";

import { useActionState } from "react";
import { loginAdminAction } from "@/lib/admin/actions";

export function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(loginAdminAction, {});

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <label className="flex flex-col gap-2 text-[13px] font-medium text-ink">
        Email
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          className="min-h-11 rounded-xs border border-soft-zinc bg-white px-3 text-[14px] outline-none focus-visible:border-cobalt"
        />
      </label>
      <label className="flex flex-col gap-2 text-[13px] font-medium text-ink">
        Kata sandi
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="min-h-11 rounded-xs border border-soft-zinc bg-white px-3 text-[14px] outline-none focus-visible:border-cobalt"
        />
      </label>
      {state.error ? (
        <p role="alert" className="border-l-2 border-amber px-3 py-2 text-[13px] text-ink">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 items-center justify-center rounded-xs border border-ink bg-ink px-4 py-2 font-mono text-[12px] uppercase tracking-[0.5px] text-white transition-colors hover:border-cobalt hover:bg-cobalt disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Memverifikasi..." : "Masuk"}
      </button>
    </form>
  );
}
