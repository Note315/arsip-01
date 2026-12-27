import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/product";
import { formatRupiah } from "@/lib/utils/currency";
import { StatusBadge } from "@/components/ui/status-badge";

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex h-full flex-col rounded-xs border border-soft-zinc bg-white transition-colors duration-120 hover:border-ink focus-visible:outline-none"
    >
      <div className="relative aspect-square w-full overflow-hidden border-b border-soft-zinc bg-light-zinc">
        <Image
          src={product.image}
          alt={product.title}
          fill
          sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
          className="object-cover transition-transform duration-200 group-hover:scale-[1.015]"
          unoptimized
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <StatusBadge status={product.status} />
        <span className="font-mono text-[11px] uppercase tracking-[0.6px] text-muted">
          {product.category}
        </span>
        <h3 className="text-[13px] font-semibold leading-[20px] text-ink sm:text-[16px] sm:leading-[22px]">
          {product.title}
        </h3>
        <p className="font-mono text-[12px] uppercase text-muted">
          {product.condition}
        </p>
        <div className="mt-auto border-t border-soft-zinc pt-3">
          {product.originalPrice ? (
            <p className="mb-1 font-mono text-[11px] text-muted line-through">
              {formatRupiah(product.originalPrice)}
            </p>
          ) : null}
          <p className="font-mono text-[13px] font-medium tabular-nums text-ink sm:text-[18px]">
            {formatRupiah(product.price)}
          </p>
        </div>
      </div>
    </Link>
  );
}
