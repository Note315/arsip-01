"use client";

import { useMemo, useState } from "react";
import type {
  Product,
  ProductCategory,
  ProductCondition,
  ProductStatus,
} from "@/types/product";
import { ProductCard } from "@/components/product/product-card";

type CatalogProps = {
  initialProducts: Product[];
};

type SortOption = "newest" | "price-asc" | "price-desc";

const categories: Array<{ value: "ALL" | ProductCategory; label: string }> = [
  { value: "ALL", label: "All Items" },
  { value: "CAMERA", label: "Cameras" },
  { value: "ELECTRONICS", label: "Electronics" },
  { value: "FASHION", label: "Fashion" },
  { value: "ACCESSORIES", label: "Accessories" },
  { value: "COLLECTIBLES", label: "Collectibles" },
];

export function Catalog({ initialProducts }: CatalogProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"ALL" | ProductCategory>("ALL");
  const [status, setStatus] = useState<"ALL" | ProductStatus>("ALL");
  const [condition, setCondition] = useState<"ALL" | ProductCondition>("ALL");
  const [sort, setSort] = useState<SortOption>("newest");

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const result = initialProducts.filter((product) => {
      const matchesSearch =
        query.length === 0 ||
        product.title.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      const matchesCategory =
        category === "ALL" || product.category === category;
      const matchesStatus = status === "ALL" || product.status === status;
      const matchesCondition =
        condition === "ALL" || product.condition === condition;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus &&
        matchesCondition
      );
    });

    if (sort === "price-asc") return [...result].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") return [...result].sort((a, b) => b.price - a.price);
    return [...result].sort((a, b) => a.order - b.order);
  }, [category, condition, initialProducts, search, sort, status]);

  const resetFilters = () => {
    setSearch("");
    setCategory("ALL");
    setStatus("ALL");
    setCondition("ALL");
    setSort("newest");
  };

  const hasActiveFilters =
    search.length > 0 ||
    category !== "ALL" ||
    status !== "ALL" ||
    condition !== "ALL" ||
    sort !== "newest";

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 items-center gap-2 sm:grid-cols-6 lg:grid-cols-[minmax(240px,1.4fr)_repeat(3,minmax(150px,1fr))]">
          <label className="relative col-span-2 flex min-w-0 items-center sm:col-span-6 lg:col-span-1">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari kamera, lensa, keyboard..."
              aria-label="Cari produk"
              className="w-full rounded-md border border-[#E5E5E5] bg-white px-3 py-2.5 text-[14px] text-ink placeholder:text-muted focus:border-[1.5px] focus:border-[#111111] focus:outline-none focus:ring-0 sm:py-2 sm:text-[13px]"
            />
          </label>

          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as "ALL" | ProductStatus)
            }
            aria-label="Filter ketersediaan"
            className="col-span-1 w-full min-w-0 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-2 py-2.5 text-[13px] font-medium text-ink focus:border-[1.5px] focus:border-[#111111] focus:outline-none focus:ring-0 sm:col-span-2 sm:py-2 sm:text-[12px] lg:col-span-1"
          >
            <option value="ALL">Semua status</option>
            <option value="AVAILABLE">Available</option>
            <option value="BOOKED">Booked</option>
            <option value="SOLD">Sold</option>
          </select>

          <select
            value={condition}
            onChange={(event) =>
              setCondition(event.target.value as "ALL" | ProductCondition)
            }
            aria-label="Filter kondisi"
            className="col-span-1 w-full min-w-0 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-2 py-2.5 text-[13px] font-medium text-ink focus:border-[1.5px] focus:border-[#111111] focus:outline-none focus:ring-0 sm:col-span-2 sm:py-2 sm:text-[12px] lg:col-span-1"
          >
            <option value="ALL">Semua kondisi</option>
            <option value="LIKE NEW">Like new</option>
            <option value="EXCELLENT">Excellent</option>
            <option value="GOOD">Good</option>
            <option value="FAIR">Fair</option>
          </select>

          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortOption)}
            aria-label="Urutkan produk"
            className="col-span-2 w-full min-w-0 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-2 py-2.5 text-[13px] font-medium text-ink focus:border-[1.5px] focus:border-[#111111] focus:outline-none focus:ring-0 sm:col-span-2 sm:py-2 sm:text-[12px] lg:col-span-1"
          >
            <option value="newest">Terbaru</option>
            <option value="price-asc">Harga terendah</option>
            <option value="price-desc">Harga tertinggi</option>
          </select>
        </div>

        <div
          className="flex flex-nowrap items-center gap-2 overflow-x-auto whitespace-nowrap border-b border-soft-zinc pb-3"
          role="tablist"
          aria-label="Kategori produk"
        >
          {categories.map((item) => (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={category === item.value}
              onClick={() => setCategory(item.value)}
              className={`shrink-0 rounded-md px-3 py-2 text-[13px] font-medium transition-colors sm:py-1.5 sm:text-[12px] ${
                category === item.value
                  ? "bg-black text-white"
                  : "text-muted hover:bg-[#F5F5F5] hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {hasActiveFilters ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-soft-zinc bg-light-zinc px-3 py-3 sm:py-2">
            <span className="text-[14px] font-medium text-ink sm:text-[13px]">
              Filter aktif
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-md border border-ink px-3 py-1.5 text-[13px] font-medium text-ink transition-colors hover:bg-black hover:text-white"
            >
              Reset filter
            </button>
          </div>
        ) : null}
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 items-stretch gap-3 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xs border border-soft-zinc bg-white px-6 py-16 text-center">
          <h3 className="text-[20px] font-semibold text-ink">
            {initialProducts.length === 0
              ? "No items available."
              : "No items found."}
          </h3>
          <p className="text-[14px] text-muted">
            {initialProducts.length === 0
              ? "Please check back later."
              : "Try another keyword or remove some filters."}
          </p>
          {initialProducts.length > 0 ? (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 rounded-xs bg-ink px-4 py-2 font-mono text-[12px] uppercase text-white hover:bg-cobalt"
            >
              Reset filter
            </button>
          ) : null}
        </div>
      )}
    </>
  );
}
