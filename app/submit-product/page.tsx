import Link from "next/link";
import { Container } from "@/components/layout/container";
import { ProductSubmissionForm } from "@/components/product/product-submission-form";

export default function SubmitProductPage() {
  return (
    <main className="flex-1">
      <Container className="max-w-4xl py-8 sm:py-12">
        <div className="mb-7 border-b border-soft-zinc pb-6">
          <Link
            href="/"
            className="font-mono text-[10px] uppercase tracking-[0.5px] text-muted hover:text-cobalt"
          >
            ← Kembali ke katalog
          </Link>
          <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.6px] text-muted">
            05 / Product submission
          </p>
          <h1 className="mt-2 text-[26px] font-semibold tracking-tight text-ink sm:text-[32px]">
            Ajukan barang pilihanmu
          </h1>
          <p className="mt-2 max-w-2xl text-[14px] leading-6 text-muted">
            Ceritakan kondisi barang dengan jujur dan sertakan foto yang jelas.
            Setiap pengajuan ditinjau sebelum dipertimbangkan untuk katalog.
          </p>
        </div>

        <ProductSubmissionForm
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
        />
      </Container>
    </main>
  );
}
