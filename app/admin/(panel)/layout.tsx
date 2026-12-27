import type { ReactNode } from "react";
import { Suspense } from "react";
import { connection } from "next/server";
import { AdminShell } from "@/components/admin/admin-shell";
import { Container } from "@/components/layout/container";
import { requireAdminPage } from "@/lib/admin/auth";

async function AdminPanelContent({ children }: { children: ReactNode }) {
  await connection();
  const { user } = await requireAdminPage();

  return <AdminShell email={user.email}>{children}</AdminShell>;
}

function AdminPanelLoading() {
  return (
    <main className="flex-1" aria-busy="true">
      <Container className="py-8 sm:py-10">
        <p
          role="status"
          className="border-l-2 border-soft-zinc px-3 py-2 font-mono text-[11px] uppercase tracking-[0.5px] text-muted"
        >
          Memverifikasi akses admin...
        </p>
      </Container>
    </main>
  );
}

export default function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<AdminPanelLoading />}>
      <AdminPanelContent>{children}</AdminPanelContent>
    </Suspense>
  );
}
