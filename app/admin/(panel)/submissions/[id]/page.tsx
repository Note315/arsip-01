import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Container } from "@/components/layout/container";
import { reviewProductSubmissionAction } from "@/app/admin/(panel)/products/actions";
import { getPendingProductSubmission } from "@/lib/admin/products";
import { formatRupiah } from "@/lib/utils/currency";
import { ProductIdSchema } from "@/lib/validation/product";

type SubmissionDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function SubmissionDetailPage({
  params,
}: SubmissionDetailPageProps) {
  await connection();
  const { id } = await params;
  const idResult = ProductIdSchema.safeParse(id);
  if (!idResult.success) notFound();

  const submission = await getPendingProductSubmission(idResult.data);
  if (!submission) notFound();

  const { product, submitter, images } = submission;

  return (
    <main className="flex-1">
      <Container className="flex max-w-5xl flex-col gap-7 py-8 sm:py-10">
        <section className="border-b border-soft-zinc pb-6">
          <Link
            href="/admin/submissions"
            className="font-mono text-[10px] uppercase tracking-[0.5px] text-muted hover:text-cobalt"
          >
            ← Semua pengajuan
          </Link>
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.6px] text-muted">
            Pengajuan · {product.reference}
          </p>
          <h1 className="mt-2 text-[26px] font-semibold tracking-tight text-ink">
            {product.title}
          </h1>
          <p className="mt-1 text-[13px] text-muted">
            {product.category} · {product.condition}
          </p>
        </section>

        <section className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="flex flex-col gap-6">
            <div className="grid gap-3 sm:grid-cols-2">
              {images.map((image) => (
                <figure key={image.id} className="border border-soft-zinc bg-white p-2">
                  <Image
                    src={image.url}
                    alt={image.alt_text}
                    width={720}
                    height={540}
                    unoptimized
                    className="aspect-[4/3] w-full bg-light-zinc object-contain"
                  />
                  {image.defect_label ? (
                    <figcaption className="px-1 pt-2 text-[12px] text-muted">
                      {image.defect_label}
                    </figcaption>
                  ) : null}
                </figure>
              ))}
            </div>

            <dl className="grid gap-4 border border-soft-zinc bg-white p-5 sm:grid-cols-2">
              <Detail label="Harga jual" value={formatRupiah(product.price)} />
              <Detail
                label="Harga awal"
                value={
                  product.originalPrice
                    ? formatRupiah(product.originalPrice)
                    : "Tidak dicantumkan"
                }
              />
              <Detail label="Lokasi" value={product.location} />
              <Detail
                label="Durasi pemakaian"
                value={product.usageDuration ?? "Tidak dicantumkan"}
              />
              <Detail
                label="Kelengkapan dan aksesori"
                value={product.completeness ?? "Tidak dicantumkan"}
              />
              <Detail
                label="Catatan kondisi dan kekurangan"
                value={product.defectsNote ?? "Tidak dicantumkan"}
              />
              <div className="sm:col-span-2">
                <Detail label="Deskripsi" value={product.description} />
              </div>
            </dl>
          </div>

          <aside className="flex h-fit flex-col gap-5 border border-soft-zinc bg-white p-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.5px] text-muted">
                Informasi pengaju
              </p>
              <p className="mt-3 text-[14px] font-medium text-ink">
                {submitter.submitter_name}
              </p>
              <p className="mt-1 text-[13px] text-muted">
                WhatsApp: {submitter.whatsapp_number}
              </p>
              <p className="mt-1 break-all text-[13px] text-muted">
                Email: {submitter.email ?? "Tidak dicantumkan"}
              </p>
              <p className="mt-3 font-mono text-[10px] text-muted">
                Dikirim{" "}
                {new Intl.DateTimeFormat("id-ID", {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(submitter.submitted_at))}
              </p>
            </div>

            <div className="border-t border-soft-zinc pt-5">
              <p className="text-[12px] leading-5 text-muted">
                Persetujuan tidak langsung menerbitkan produk. Produk tetap
                menjadi draft sampai admin menerbitkannya dari inventaris.
              </p>
              <form
                action={reviewProductSubmissionAction.bind(
                  null,
                  product.id,
                  "APPROVED",
                )}
              >
                <button
                  type="submit"
                  className="mt-4 inline-flex min-h-11 w-full items-center justify-center border border-ink bg-ink px-4 font-mono text-[11px] uppercase tracking-[0.5px] text-white hover:border-cobalt hover:bg-cobalt"
                >
                  Setujui pengajuan
                </button>
              </form>
              <form
                action={reviewProductSubmissionAction.bind(
                  null,
                  product.id,
                  "REJECTED",
                )}
              >
                <button
                  type="submit"
                  className="mt-2 inline-flex min-h-11 w-full items-center justify-center border border-soft-zinc bg-white px-4 font-mono text-[11px] uppercase tracking-[0.5px] text-ink hover:border-amber hover:text-amber"
                >
                  Tolak pengajuan
                </button>
              </form>
            </div>
          </aside>
        </section>
      </Container>
    </main>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-mono text-[10px] uppercase tracking-[0.5px] text-muted">
        {label}
      </dt>
      <dd className="mt-1 whitespace-pre-wrap text-[13px] leading-5 text-ink">
        {value}
      </dd>
    </div>
  );
}
