import { Catalog } from "@/components/product/catalog";
import { Container } from "@/components/layout/container";
import Link from "next/link";
import { getProducts } from "@/lib/products";
import { connection } from "next/server";

export default async function Home() {
  await connection();
  const products = await getProducts();

  return (
    <main className="flex-1">
      <section id="tentang" className="border-b border-soft-zinc bg-white">
        <Container className="grid items-center gap-6 py-5 sm:py-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.5px] text-ink sm:text-[40px] sm:leading-[46px] sm:tracking-[-0.8px]">
              Good Things Deserve Another Life.
            </h1>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[13px] leading-[20px] text-muted sm:text-[14px] sm:leading-[22px]">
              Temukan barang pilihan dengan kondisi yang dijelaskan secara jujur.
              Setiap item memiliki cerita dan hanya tersedia satu unit.
            </p>
            <Link
              href="/submit-product"
              className="mt-4 inline-flex min-h-10 items-center border border-ink px-3 font-mono text-[10px] uppercase tracking-[0.4px] text-ink hover:bg-black hover:!text-white"
            >
              Ajukan barang
            </Link>
          </div>
        </Container>
      </section>

      <Container className="flex flex-col gap-5 py-6 sm:gap-8 sm:py-12">
        <div className="flex flex-col justify-between gap-4 border-b border-soft-zinc pb-6 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1.5">
            <p className="font-mono text-[12px] uppercase tracking-[0.6px] text-muted">
              01 / The Collection
            </p>
            <h2 className="text-[20px] font-semibold leading-[26px] text-ink sm:text-[28px] sm:leading-[35px]">
              Available Items
            </h2>
            <p className="text-[13px] text-muted sm:text-[14px]">
              Explore our current selection of pre-owned goods.
            </p>
          </div>
          <p className="font-mono text-[12px] uppercase tabular-nums text-ink">
            {products.length} {products.length === 1 ? "ITEM" : "ITEM TERDAFTAR"}
          </p>
        </div>

        <section id="katalog" className="flex flex-col gap-6">
          <Catalog initialProducts={products} />
        </section>
      </Container>
    </main>
  );
}
