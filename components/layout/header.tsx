import Link from "next/link";
import { Container } from "@/components/layout/container";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-soft-zinc bg-white">
      <Container className="flex h-16 items-center justify-between gap-3 sm:gap-6">
        <Link
          href="/"
          className="flex shrink-0 items-baseline gap-3 rounded-xs focus-visible:outline-none"
        >
          <span className="text-base font-bold tracking-tight text-ink">
            ARSIP.01
          </span>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.6px] text-muted sm:inline">
            CURATED SECONDHAND GOODS
          </span>
        </Link>
        <nav
          aria-label="Navigasi utama"
          className="flex shrink-0 items-center gap-2 sm:gap-5"
        >
          <Link
            href="#katalog"
            className="rounded-xs px-2.5 py-2 text-[12px] font-medium text-ink transition-colors duration-120 ease-out hover:bg-black hover:text-white sm:px-3 sm:text-[13px]"
          >
            Katalog
          </Link>
          <Link
            href="#tentang"
            className="rounded-xs px-2.5 py-2 text-[12px] font-medium text-ink transition-colors duration-120 ease-out hover:bg-black hover:text-white sm:px-3 sm:text-[13px]"
          >
            Tentang
          </Link>
          <a
            href="#katalog"
            id="header-search-btn"
            aria-label="Cari katalog"
            className="inline-flex size-9 items-center justify-center rounded-xs border border-soft-zinc bg-white text-ink transition-colors duration-120 ease-out hover:border-ink"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </a>
          <a
            href="https://wa.me/6281234567890"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center rounded-xs border border-ink bg-ink px-3 text-[12px] font-medium text-white transition-colors duration-120 ease-out hover:bg-cobalt hover:border-cobalt sm:px-4 sm:text-[13px]"
          >
            WhatsApp
          </a>
        </nav>
      </Container>
    </header>
  );
}
