import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Container } from "@/components/layout/container";
import { getPendingProductSubmissions } from "@/lib/admin/products";
import { formatRupiah } from "@/lib/utils/currency";

type SubmissionQueueProps = {
  searchParams: Promise<{ reviewed?: string }>;
};

export default async function SubmissionQueue({
  searchParams,
}: SubmissionQueueProps) {
  await connection();
  const [submissions, { reviewed }] = await Promise.all([
    getPendingProductSubmissions(),
    searchParams,
  ]);

  return (
    <main className="flex-1">
      <Container className="flex flex-col gap-7 py-8 sm:py-10">
        <section className="border-b border-soft-zinc pb-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.6px] text-muted">
            05 / Moderation
          </p>
          <h1 className="mt-2 text-[26px] font-semibold tracking-tight text-ink">
            Pengajuan produk
          </h1>
          <p className="mt-1 text-[13px] text-muted">
            Tinjau detail dan foto sebelum menyetujui atau menolak pengajuan.
          </p>
        </section>

        {reviewed === "approved" || reviewed === "rejected" ? (
          <p role="status" className="border-l-2 border-emerald px-3 py-2 text-[13px] text-ink">
            Pengajuan berhasil {reviewed === "approved" ? "disetujui" : "ditolak"}.
          </p>
        ) : null}

        {submissions.length > 0 ? (
          <div className="overflow-x-auto border border-soft-zinc bg-white">
            <table className="w-full min-w-[700px] border-collapse text-left">
              <thead>
                <tr className="border-b border-soft-zinc bg-light-zinc font-mono text-[10px] uppercase tracking-[0.4px] text-muted">
                  <th scope="col" className="px-4 py-3 font-medium">Produk</th>
                  <th scope="col" className="px-4 py-3 font-medium">Pengaju</th>
                  <th scope="col" className="px-4 py-3 font-medium">Harga</th>
                  <th scope="col" className="px-4 py-3 font-medium">Dikirim</th>
                  <th scope="col" className="px-4 py-3 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission) => (
                  <tr
                    key={submission.id}
                    className="border-b border-soft-zinc last:border-0"
                  >
                    <td className="px-4 py-3">
                      <div className="flex min-w-56 items-center gap-3">
                        <Image
                          src={submission.image}
                          alt={submission.title}
                          width={48}
                          height={48}
                          unoptimized
                          className="size-12 rounded-xs border border-soft-zinc bg-light-zinc object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-ink">
                            {submission.title}
                          </p>
                          <p className="mt-1 font-mono text-[10px] text-muted">
                            {submission.reference} · {submission.category}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[13px] text-ink">
                      {submission.submitterName}
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px] tabular-nums text-ink">
                      {formatRupiah(submission.price)}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-muted">
                      {new Intl.DateTimeFormat("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(submission.submittedAt))}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/submissions/${submission.id}`}
                        className="font-mono text-[10px] uppercase text-cobalt underline underline-offset-4"
                      >
                        Tinjau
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
              Tidak ada pengajuan yang menunggu.
            </p>
            <p className="mt-1 text-[13px] text-muted">
              Pengajuan baru akan muncul di sini setelah pengiriman berhasil.
            </p>
          </div>
        )}
      </Container>
    </main>
  );
}
