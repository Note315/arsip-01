import { Container } from "@/components/layout/container";

export function Footer() {
  return (
    <footer className="border-t border-soft-zinc bg-white">
      <Container className="grid gap-6 py-8 md:grid-cols-3">
        <div className="flex flex-col gap-2">
          <span className="text-[16px] font-bold text-ink">ARSIP.01</span>
          <p className="max-w-sm text-[13px] leading-[20px] text-muted">
            Arsip barang bekas terkurasi dengan laporan kondisi jujur dan foto
            detail apa adanya.
          </p>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[12px] uppercase tracking-[0.6px] text-muted">
            Lokasi & Pengiriman
          </span>
          <p className="text-[13px] text-ink">Lamongan, Jawa Timur, Indonesia</p>
          <p className="text-[13px] text-muted">
            COD Lamongan & Pengiriman Seluruh Indonesia
          </p>
        </div>
        <div className="flex flex-col gap-1 md:items-end">
          <span className="font-mono text-[12px] uppercase tracking-[0.6px] text-muted">
            Kontak Langsung
          </span>
          <a
            href="https://wa.me/6281234567890"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[12px] text-cobalt hover:underline"
          >
            +62 812-3456-7890
          </a>
          <span className="mt-2 font-mono text-[12px] text-muted">
            © 2026 ARSIP.01
          </span>
        </div>
      </Container>
    </footer>
  );
}
