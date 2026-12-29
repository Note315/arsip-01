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
  const [showConfirm, setShowConfirm] = useState(false);

  function handleDelete() {
    setError(null);
    setShowConfirm(false);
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
        onClick={() => setShowConfirm(true)}
        className="min-h-10 border border-amber px-4 font-mono text-[11px] uppercase tracking-[0.5px] text-amber hover:bg-amber hover:text-white disabled:opacity-50"
      >
        {isPending ? "Menghapus..." : "Hapus produk"}
      </button>
      {error ? (
        <p role="alert" className="max-w-sm text-[12px] text-amber">
          {error}
        </p>
      ) : null}

      {showConfirm ? (
        <div
          id="delete-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-item-name"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-sm border border-soft-zinc bg-white p-5">
            <p id="delete-item-name" className="text-[14px] font-medium text-ink">
              Hapus produk?
            </p>
            <p className="mt-2 text-[13px] text-muted">
              {productTitle} dan semua fotonya akan dihapus secara permanen.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="min-h-10 flex-1 border border-soft-zinc bg-white px-4 font-mono text-[11px] uppercase tracking-[0.5px] text-ink hover:border-ink"
              >
                <span id="cancel-delete">Batal</span>
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleDelete}
                className="min-h-10 flex-1 border border-amber bg-amber px-4 font-mono text-[11px] uppercase tracking-[0.5px] text-white hover:opacity-90 disabled:opacity-50"
              >
                <span id="confirm-delete">Hapus</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
