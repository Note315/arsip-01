import Link from "next/link";
import type { ReactNode } from "react";
import { logoutAdminAction } from "@/lib/admin/actions";
import { Container } from "@/components/layout/container";

export function AdminShell({
  children,
  email,
}: {
  children: ReactNode;
  email: string | undefined;
}) {
  return (
    <div className="flex-1">
      <div className="border-b border-soft-zinc bg-white">
        <Container className="flex min-h-14 flex-wrap items-center justify-between gap-3 py-3">
          <nav aria-label="Navigasi admin" className="flex items-center gap-5">
            <Link
              href="/admin"
              className="font-mono text-[12px] font-semibold uppercase tracking-[0.5px] text-ink hover:text-cobalt"
            >
              Admin / Inventaris
            </Link>
            <Link
              href="/admin/submissions"
              className="font-mono text-[11px] uppercase tracking-[0.4px] text-muted hover:text-cobalt"
            >
              Pengajuan
            </Link>
            <Link
              href="/admin/products/new"
              className="font-mono text-[11px] uppercase tracking-[0.4px] text-muted hover:text-cobalt"
            >
              + Produk
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            {email ? (
              <span className="hidden max-w-56 truncate font-mono text-[11px] text-muted sm:inline">
                {email}
              </span>
            ) : null}
            <form action={logoutAdminAction}>
              <button
                type="submit"
                className="font-mono text-[11px] uppercase tracking-[0.4px] text-muted underline decoration-soft-zinc underline-offset-4 hover:text-ink"
              >
                Keluar
              </button>
            </form>
          </div>
        </Container>
      </div>
      {children}
    </div>
  );
}
