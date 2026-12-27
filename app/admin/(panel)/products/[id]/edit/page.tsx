import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { DeleteProductButton } from "@/components/admin/delete-product-button";
import { ProductEditor } from "@/components/admin/product-editor";
import { ProductImageManager } from "@/components/admin/product-image-manager";
import { Container } from "@/components/layout/container";
import { getAdminProductById } from "@/lib/admin/products";
import { ProductIdSchema } from "@/lib/validation/product";

type EditProductPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
};

export default async function EditProductPage({
  params,
  searchParams,
}: EditProductPageProps) {
  await connection();
  const { id } = await params;
  const idResult = ProductIdSchema.safeParse(id);
  if (!idResult.success) notFound();

  const product = await getAdminProductById(idResult.data);
  if (!product) notFound();

  const { created } = await searchParams;

  return (
    <main className="flex-1">
      <Container className="flex max-w-5xl flex-col gap-6 py-8 sm:py-10">
        <div className="flex flex-col justify-between gap-4 border-b border-soft-zinc pb-5 sm:flex-row sm:items-end">
          <div>
            <Link
              href="/admin"
              className="font-mono text-[10px] uppercase tracking-[0.5px] text-muted hover:text-cobalt"
            >
              ← Inventaris
            </Link>
            <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.6px] text-muted">
              {product.reference} / Edit item
            </p>
            <h1 className="mt-2 text-[25px] font-semibold tracking-tight text-ink">
              Edit produk
            </h1>
          </div>
          <DeleteProductButton
            productId={product.id}
            productTitle={product.title}
          />
        </div>

        {created === "1" ? (
          <p role="status" className="border-l-2 border-emerald px-3 py-2 text-[13px] text-ink">
            Produk dibuat. Lengkapi foto dan tinjau sebelum dipublikasikan.
          </p>
        ) : null}

        <ProductEditor product={product} />
        <ProductImageManager
          productId={product.id}
          productTitle={product.title}
          images={product.images}
        />
      </Container>
    </main>
  );
}
