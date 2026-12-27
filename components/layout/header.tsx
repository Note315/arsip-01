import Link from "next/link";
import { Container } from "@/components/layout/container";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-soft-zinc bg-white">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link
          href="/"
          className="flex min-w-0 items-baseline gap-3 rounded-xs focus-visible:outline-none"
        >
          <span className="text-base font-bold tracking-tight text-ink">
            ARSIP.01
          </span>
          <span className="hidden font-mono text-[12px] font-medium uppercase tracking-[0.6px] text-muted sm:inline">
            Curated secondhand goods
          </span>
        </Link>
        <nav aria-label="Navigasi utama" className="flex shrink-0 items-center gap-2 sm:gap-6">
          <Link
            href="/submit-product"
            className="hidden text-[12px] font-medium text-ink transition-colors duration-120 ease-out hover:text-cobalt sm:inline"
          >
            Ajukan barang
          </Link>
          <Link
            href="/#katalog"
            className="border-b border-cobalt pb-0.5 text-[12px] font-medium text-cobalt"
          >
            Katalog
          </Link>
          <Link
            href="/#tentang"
            className="hidden text-[12px] font-medium text-ink transition-colors duration-120 ease-out hover:text-cobalt sm:inline"
          >
            Tentang
          </Link>
          <Link
            href="/#katalog"
            aria-label="Cari katalog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xs border border-soft-zinc bg-white text-ink hover:border-ink"
          >
            <span aria-hidden="true" className="font-mono text-[16px]">/</span>
          </Link>
          <a
            href="https://wa.me/6281234567890"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xs bg-ink px-2.5 py-2 font-mono text-[11px] uppercase text-white hover:bg-cobalt sm:px-3 sm:text-[12px]"
          >
            WhatsApp
          </a>
        </nav>
      </Container>
    </header>
  );
}
