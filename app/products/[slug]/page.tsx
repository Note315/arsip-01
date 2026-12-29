import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { StatusBadge } from "@/components/ui/status-badge";
import { getProductBySlug } from "@/lib/products";
import { formatRupiah } from "@/lib/utils/currency";
import { connection } from "next/server";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) return {};

  return {
    title: product.title,
    description: product.description,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  await connection();
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const message = encodeURIComponent(
    `Halo ARSIP.01, saya tertarik dengan ${product.title}.`,
  );
  const whatsappUrl = `https://wa.me/6281234567890?text=${message}`;
  const isPurchasable = product.status === "AVAILABLE";

  return (
    <main className="flex-1">
      <Container className="py-6 sm:py-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 font-mono text-[12px] uppercase text-muted"
        >
          <Link href="/" className="hover:text-cobalt">
            Home
          </Link>
          <span>/</span>
          <Link href="/#katalog" className="hover:text-cobalt">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-ink">{product.reference}</span>
        </nav>

        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <section
            aria-label="Galeri Produk"
            className="lg:col-span-7"
          >
            <div className="relative aspect-square w-full overflow-hidden rounded-xs border border-soft-zinc bg-light-zinc">
              <Image
                src={product.image}
                alt={product.title}
                fill
                sizes="(max-width: 1023px) 100vw, 58vw"
                className="object-cover"
                unoptimized
                priority
              />
            </div>
          </section>

          <section className="flex flex-col gap-5 lg:col-span-5">
            <div className="flex flex-col gap-3 border-b border-soft-zinc pb-5">
              <p className="font-mono text-[12px] uppercase tracking-[0.6px] text-muted">
                {product.category} / {product.reference}
              </p>
              <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.5px] text-ink sm:text-[32px] sm:leading-[40px]">
                {product.title}
              </h1>
              <div className="flex items-center justify-between gap-4">
                <StatusBadge status={product.status} />
                <p className="font-mono text-[12px] uppercase text-muted">
                  {product.condition}
                </p>
              </div>
              {product.originalPrice ? (
                <p className="font-mono text-[12px] text-muted line-through">
                  Harga Awal: {formatRupiah(product.originalPrice)}
                </p>
              ) : null}
              <p className="font-mono text-[24px] font-medium tabular-nums text-ink">
                {formatRupiah(product.price)}
              </p>
            </div>

            <section
              aria-labelledby="condition-heading"
              className="flex flex-col gap-3"
            >
              <h2
                id="condition-heading"
                className="font-mono text-[12px] uppercase tracking-[0.6px] text-muted"
              >
                Laporan Kondisi
              </h2>
              <dl className="grid gap-px overflow-hidden rounded-xs border border-soft-zinc bg-soft-zinc">
                <div className="grid grid-cols-[130px_1fr] gap-3 bg-white px-3 py-3">
                  <dt className="text-[13px] text-muted">Kondisi umum</dt>
                  <dd className="font-mono text-[12px] uppercase text-ink">
                    {product.condition}
                  </dd>
                </div>
                {product.usageDuration ? (
                  <div className="grid grid-cols-[130px_1fr] gap-3 bg-white px-3 py-3">
                    <dt className="text-[13px] text-muted">Durasi pakai</dt>
                    <dd className="text-[13px] text-ink">
                      {product.usageDuration}
                    </dd>
                  </div>
                ) : null}
                {product.completeness ? (
                  <div className="grid grid-cols-[130px_1fr] gap-3 bg-white px-3 py-3">
                    <dt className="text-[13px] text-muted">Kelengkapan</dt>
                    <dd className="text-[13px] text-ink">
                      {product.completeness}
                    </dd>
                  </div>
                ) : null}
              </dl>
              {product.defectsNote ? (
                <div className="rounded-xs border border-amber/40 bg-[#FFF7ED] px-3 py-3">
                  <p className="mb-1 font-mono text-[12px] uppercase text-amber">
                    Known defects
                  </p>
                  <p className="text-[13px] leading-[20px] text-ink">
                    {product.defectsNote}
                  </p>
                </div>
              ) : null}
            </section>

            <section className="flex flex-col gap-2">
              <h2 className="font-mono text-[12px] uppercase tracking-[0.6px] text-muted">
                Deskripsi
              </h2>
              <p className="text-[14px] leading-[22px] text-ink">
                {product.description}
              </p>
            </section>

            <section className="flex flex-col gap-2 border-t border-soft-zinc pt-4">
              <p className="text-[13px] text-muted">
                Lokasi: <span className="text-ink">{product.location}</span>
              </p>
              <p className="text-[13px] text-muted">
                COD Lamongan & pengiriman seluruh Indonesia
              </p>
              {isPurchasable ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex min-h-12 items-center justify-center rounded-xs border border-ink bg-ink px-5 py-3 font-mono text-[12px] uppercase tracking-[0.6px] text-white hover:border-cobalt hover:bg-cobalt"
                >
                  Buy via WhatsApp
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="mt-2 min-h-12 rounded-xs border border-soft-zinc bg-light-zinc px-5 py-3 font-mono text-[12px] uppercase tracking-[0.6px] text-muted"
                >
                  {product.status === "BOOKED" ? "Sudah dibooking" : "Sudah terjual"}
                </button>
              )}
            </section>
          </section>
        </div>
      </Container>
    </main>
  );
}
