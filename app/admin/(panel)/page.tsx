import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Container } from "@/components/layout/container";
import { StatusBadge } from "@/components/ui/status-badge";
import { getAdminProducts } from "@/lib/admin/products";
import { formatRupiah } from "@/lib/utils/currency";

type AdminDashboardProps = {
  searchParams: Promise<{ deleted?: string }>;
};

export default async function AdminDashboard({
  searchParams,
}: AdminDashboardProps) {
  await connection();
  const products = await getAdminProducts();
  const { deleted } = await searchParams;

  return (
    <main className="flex-1">
      <Container className="flex flex-col gap-7 py-8 sm:py-10">
        <section className="flex flex-col justify-between gap-4 border-b border-soft-zinc pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.6px] text-muted">
              04 / Inventory
            </p>
            <h1 className="mt-2 text-[26px] font-semibold tracking-tight text-ink">
              Dashboard inventaris
            </h1>
            <p className="mt-1 text-[13px] text-muted">
              Kelola detail, foto, dan publikasi produk.
            </p>
          </div>
          <Link
            href="/admin/products/new"
            className="inline-flex min-h-11 items-center justify-center border border-ink bg-ink px-4 font-mono text-[11px] uppercase tracking-[0.5px] text-white hover:border-cobalt hover:bg-cobalt"
          >
            + Tambah produk
          </Link>
        </section>

        {deleted === "1" ? (
          <p role="status" className="border-l-2 border-emerald px-3 py-2 text-[13px] text-ink">
            Produk berhasil dihapus.
          </p>
        ) : null}

        <section
          aria-label="Ringkasan inventaris"
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          {[
            { label: "Total produk", value: products.length },
            {
              label: "Available",
              value: products.filter((product) => product.status === "AVAILABLE").length,
            },
            {
              label: "Booked",
              value: products.filter((product) => product.status === "BOOKED").length,
            },
            {
              label: "Sold",
              value: products.filter((product) => product.status === "SOLD").length,
            },
            {
              label: "Unavailable",
              value: products.filter((product) => product.status === "UNAVAILABLE").length,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="border border-soft-zinc bg-white p-4"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.5px] text-muted">
                {stat.label}
              </p>
              <p className="mt-3 font-mono text-[24px] tabular-nums text-ink">
                {stat.value.toString().padStart(2, "0")}
              </p>
            </div>
          ))}
        </section>

        <section aria-labelledby="inventory-heading">
          <div className="mb-3 flex items-end justify-between gap-4">
            <div>
              <h2
                id="inventory-heading"
                className="text-[18px] font-semibold text-ink"
              >
                Semua produk
              </h2>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.5px] text-muted">
                {products.length} terdaftar
              </p>
            </div>
          </div>
          {products.length > 0 ? (
            <div className="overflow-x-auto border border-soft-zinc bg-white">
              <table className="w-full min-w-[760px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-soft-zinc bg-light-zinc font-mono text-[10px] uppercase tracking-[0.4px] text-muted">
                    <th scope="col" className="px-4 py-3 font-medium">Produk</th>
                    <th scope="col" className="px-4 py-3 font-medium">Kategori</th>
                    <th scope="col" className="px-4 py-3 font-medium">Harga</th>
                    <th scope="col" className="px-4 py-3 font-medium">Status</th>
                    <th scope="col" className="px-4 py-3 font-medium">Publikasi</th>
                    <th scope="col" className="px-4 py-3 font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className="border-b border-soft-zinc last:border-0"
                    >
                      <td className="px-4 py-3">
                        <div className="flex min-w-64 items-center gap-3">
                          <Image
                            src={product.image}
                            alt={product.title}
                            width={48}
                            height={48}
                            unoptimized
                            className="size-12 rounded-xs border border-soft-zinc bg-light-zinc object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-medium text-ink">
                              {product.title}
                            </p>
                            <p className="mt-1 font-mono text-[10px] text-muted">
                              {product.reference}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[10px] text-muted">
                        {product.category}
                      </td>
                      <td className="px-4 py-3 font-mono text-[12px] tabular-nums text-ink">
                        {formatRupiah(product.price)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={product.status} />
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`font-mono text-[10px] uppercase ${product.published ? "text-emerald" : "text-muted"}`}
                        >
                          {product.published ? "Published" : "Unpublished"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          className="font-mono text-[10px] uppercase text-cobalt underline underline-offset-4"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="border border-dashed border-soft-zinc bg-white px-5 py-10 text-center">
              <p className="text-[14px] font-medium text-ink">
                Inventaris masih kosong.
              </p>
              <p className="mt-1 text-[13px] text-muted">
                Tambahkan produk pertama untuk mulai mengelola katalog.
              </p>
              <Link
                href="/admin/products/new"
                className="mt-5 inline-flex min-h-10 items-center border border-ink px-4 font-mono text-[11px] uppercase text-ink hover:bg-ink hover:text-white"
              >
                Tambah produk
              </Link>
            </div>
          )}
        </section>
      </Container>
    </main>
  );
}
