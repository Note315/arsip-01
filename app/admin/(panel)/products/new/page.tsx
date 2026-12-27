import Link from "next/link";
import { Container } from "@/components/layout/container";
import { ProductEditor } from "@/components/admin/product-editor";

export default function NewProductPage() {
  return (
    <main className="flex-1">
      <Container className="flex max-w-5xl flex-col gap-6 py-8 sm:py-10">
        <div className="border-b border-soft-zinc pb-5">
          <Link
            href="/admin"
            className="font-mono text-[10px] uppercase tracking-[0.5px] text-muted hover:text-cobalt"
          >
            ← Inventaris
          </Link>
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.6px] text-muted">
            04 / New item
          </p>
          <h1 className="mt-2 text-[25px] font-semibold tracking-tight text-ink">
            Tambah produk
          </h1>
        </div>
        <ProductEditor />
      </Container>
    </main>
  );
}
