import type { ReactNode } from "react";
import { connection } from "next/server";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdminPage } from "@/lib/admin/auth";

export default async function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
  const { user } = await requireAdminPage();

  return <AdminShell email={user.email}>{children}</AdminShell>;
}
