"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteProductAction } from "@/app/admin/(panel)/products/actions";

export function DeleteProductButton({
  productId,
  productTitle,
}: {
  productId: string;
  productTitle: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleDelete() {
    if (!window.confirm(`Hapus "${productTitle}" dan semua fotonya?`)) return;

    setError(null);
    startTransition(async () => {
      const result = await deleteProductAction(productId);
      if (result.error) {
        setError(result.error);
        return;
      }
      router.replace("/admin?deleted=1");
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        disabled={isPending}
        onClick={handleDelete}
        className="min-h-10 border border-amber px-4 font-mono text-[11px] uppercase tracking-[0.4px] text-amber hover:bg-amber hover:text-white disabled:opacity-50"
      >
        {isPending ? "Menghapus..." : "Hapus produk"}
      </button>
      {error ? (
        <p role="alert" className="max-w-sm text-[12px] text-amber">
          {error}
        </p>
      ) : null}
    </div>
  );
}
