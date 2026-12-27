import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { Container } from "@/components/layout/container";
import { getAdminContext } from "@/lib/admin/auth";

type AdminLoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  await connection();
  const context = await getAdminContext();

  if (context) {
    redirect("/admin");
  }

  const { error } = await searchParams;

  return (
    <main className="flex-1">
      <Container className="grid min-h-[65vh] place-items-center py-12">
        <section className="w-full max-w-md border border-soft-zinc bg-white p-6 sm:p-8">
          <Link
            href="/"
            className="font-mono text-[11px] uppercase tracking-[0.6px] text-muted hover:text-cobalt"
          >
            ARSIP.01 / Katalog
          </Link>
          <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.6px] text-muted">
            Inventory access
          </p>
          <h1 className="mt-2 text-[25px] font-semibold tracking-tight text-ink">
            Masuk sebagai admin
          </h1>
          <p className="mb-7 mt-2 text-[13px] leading-5 text-muted">
            Halaman ini hanya untuk pengelola inventaris ARSIP.01.
          </p>
          {error === "unauthorized" ? (
            <p
              role="status"
              className="mb-5 border-l-2 border-amber px-3 py-2 text-[13px] text-ink"
            >
              Akun ini tidak memiliki akses administrator.
            </p>
          ) : null}
          <AdminLoginForm />
        </section>
      </Container>
    </main>
  );
}
