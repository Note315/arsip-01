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
        <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-12">
          <label className="relative flex items-center md:col-span-4">
            <span className="absolute left-3 font-mono text-[18px] text-muted">
              /
            </span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari kamera, lensa, keyboard..."
              aria-label="Cari produk"
              className="w-full rounded-xs border border-soft-zinc bg-white py-2 pr-3 pl-10 text-[13px] text-ink placeholder:text-muted focus:border-cobalt focus:outline-none focus:ring-1 focus:ring-cobalt"
            />
          </label>

          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as "ALL" | ProductStatus)
            }
            aria-label="Filter ketersediaan"
            className="w-full rounded-xs border border-soft-zinc bg-white px-3 py-2 font-mono text-[12px] uppercase text-ink focus:border-cobalt focus:outline-none focus:ring-1 focus:ring-cobalt md:col-span-3"
          >
            <option value="ALL">STATUS: SEMUA</option>
            <option value="AVAILABLE">STATUS: AVAILABLE</option>
            <option value="BOOKED">STATUS: BOOKED</option>
            <option value="SOLD">STATUS: SOLD</option>
          </select>

          <select
            value={condition}
            onChange={(event) =>
              setCondition(event.target.value as "ALL" | ProductCondition)
            }
            aria-label="Filter kondisi"
            className="w-full rounded-xs border border-soft-zinc bg-white px-3 py-2 font-mono text-[12px] uppercase text-ink focus:border-cobalt focus:outline-none focus:ring-1 focus:ring-cobalt md:col-span-3"
          >
            <option value="ALL">KONDISI: SEMUA</option>
            <option value="LIKE NEW">KONDISI: LIKE NEW</option>
            <option value="EXCELLENT">KONDISI: EXCELLENT</option>
            <option value="GOOD">KONDISI: GOOD</option>
            <option value="FAIR">KONDISI: FAIR</option>
          </select>

          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortOption)}
            aria-label="Urutkan produk"
            className="w-full rounded-xs border border-soft-zinc bg-white px-3 py-2 font-mono text-[12px] uppercase text-ink focus:border-cobalt focus:outline-none focus:ring-1 focus:ring-cobalt md:col-span-2"
          >
            <option value="newest">TERBARU</option>
            <option value="price-asc">HARGA TERENDAH</option>
            <option value="price-desc">HARGA TERTINGGI</option>
          </select>
        </div>

        <div
          className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-soft-zinc pb-3"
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
              className={`pb-1 font-mono text-[12px] uppercase ${
                category === item.value
                  ? "border-b-2 border-cobalt text-cobalt"
                  : "text-muted hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {hasActiveFilters ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xs border border-soft-zinc bg-light-zinc px-3 py-2">
            <span className="font-mono text-[12px] uppercase text-ink">
              Filter aktif
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="font-mono text-[12px] uppercase text-ink underline hover:text-cobalt"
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
