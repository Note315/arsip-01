"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  addProductImageAction,
  removeProductImageAction,
  setProductImagePrimaryAction,
} from "@/app/admin/(panel)/products/actions";
import type { AdminProductImage } from "@/lib/admin/products";
import { uploadProductImage } from "@/lib/supabase/storage";

type PendingImage = {
  file: File;
  previewUrl: string;
  defectLabel: string;
};

export function ProductImageManager({
  productId,
  productTitle,
  images,
}: {
  productId: string;
  productTitle: string;
  images: AdminProductImage[];
}) {
  const router = useRouter();
  const objectUrls = useRef(new Set<string>());
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(
    () => () => {
      for (const objectUrl of objectUrls.current) {
        URL.revokeObjectURL(objectUrl);
      }
    },
    [],
  );

  function handleFilesSelected(files: FileList | null) {
    if (!files) return;

    const selected = Array.from(files).map((file) => {
      const previewUrl = URL.createObjectURL(file);
      objectUrls.current.add(previewUrl);
      return { file, previewUrl, defectLabel: "" };
    });

    setPendingImages((current) => [...current, ...selected]);
    setError(null);
    setNotice(null);
  }

  function removePendingImage(image: PendingImage) {
    URL.revokeObjectURL(image.previewUrl);
    objectUrls.current.delete(image.previewUrl);
    setPendingImages((current) =>
      current.filter((pendingImage) => pendingImage !== image),
    );
  }

  function uploadImages() {
    if (pendingImages.length === 0) return;

    setError(null);
    setNotice(null);
    startTransition(async () => {
      let uploadedCount = 0;
      try {
        for (const [index, image] of pendingImages.entries()) {
          const storagePath = await uploadProductImage(productId, image.file);
          const result = await addProductImageAction({
            productId,
            storagePath,
            altText: `${productTitle} - foto ${images.length + index + 1}`,
            sortOrder: images.length + index,
            isPrimary: images.length === 0 && index === 0,
            defectLabel: image.defectLabel.trim() || null,
          });

          if (result.error) {
            throw new Error(result.error);
          }

          uploadedCount += 1;
          URL.revokeObjectURL(image.previewUrl);
          objectUrls.current.delete(image.previewUrl);
          setPendingImages((current) =>
            current.filter((pendingImage) => pendingImage !== image),
          );
        }

        setNotice(
          `${uploadedCount} foto berhasil ditambahkan ke produk.`,
        );
        router.refresh();
      } catch (uploadError) {
        if (uploadError instanceof Error) {
          setError(uploadError.message);
        } else {
          throw uploadError;
        }
      }
    });
  }

  function setPrimaryImage(imageId: string) {
    setError(null);
    setNotice(null);
    startTransition(async () => {
      try {
        const result = await setProductImagePrimaryAction(productId, imageId);
        if (result.error) throw new Error(result.error);
        setNotice(result.success ?? "Foto utama diperbarui.");
        router.refresh();
      } catch (actionError) {
        if (actionError instanceof Error) {
          setError(actionError.message);
        } else {
          throw actionError;
        }
      }
    });
  }

  function removeImage(image: AdminProductImage) {
    if (!window.confirm(`Hapus foto "${image.alt_text}"?`)) return;

    setError(null);
    setNotice(null);
    startTransition(async () => {
      try {
        const result = await removeProductImageAction(productId, image.id);
        if (result.error) throw new Error(result.error);
        setNotice(result.success ?? "Foto berhasil dihapus.");
        router.refresh();
      } catch (actionError) {
        if (actionError instanceof Error) {
          setError(actionError.message);
        } else {
          throw actionError;
        }
      }
    });
  }

  return (
    <section className="flex flex-col gap-5 border-t border-soft-zinc pt-7">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.6px] text-muted">
          Foto produk
        </p>
        <h2 className="mt-1 text-[18px] font-semibold text-ink">
          Kelola gambar
        </h2>
      </div>

      {error ? (
        <p role="alert" className="border-l-2 border-amber px-3 py-2 text-[13px] text-ink">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p role="status" className="border-l-2 border-emerald px-3 py-2 text-[13px] text-ink">
          {notice}
        </p>
      ) : null}

      {images.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((image) => (
            <li
              key={image.id}
              className="overflow-hidden rounded-xs border border-soft-zinc bg-white"
            >
              <div className="relative aspect-square bg-light-zinc">
                <Image
                  src={image.url}
                  alt={image.alt_text}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  unoptimized
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col gap-2 p-3">
                <p className="truncate text-[12px] text-ink">{image.alt_text}</p>
                {image.defect_label ? (
                  <p className="text-[11px] text-amber">
                    Catatan: {image.defect_label}
                  </p>
                ) : null}
                {image.is_primary ? (
                  <span className="font-mono text-[10px] uppercase text-emerald">
                    Foto utama
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setPrimaryImage(image.id)}
                    className="self-start font-mono text-[10px] uppercase text-muted underline underline-offset-4 hover:text-cobalt disabled:opacity-50"
                  >
                    Jadikan utama
                  </button>
                )}
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => removeImage(image)}
                  className="self-start font-mono text-[10px] uppercase text-amber underline underline-offset-4 disabled:opacity-50"
                >
                  Hapus foto
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="border border-dashed border-soft-zinc bg-white px-4 py-6 text-[13px] text-muted">
          Belum ada foto untuk produk ini.
        </p>
      )}

      {pendingImages.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {pendingImages.map((image) => (
            <li
              key={`${image.file.name}-${image.previewUrl}`}
              className="overflow-hidden rounded-xs border border-soft-zinc bg-white"
            >
              <div className="relative aspect-square bg-light-zinc">
                <Image
                  src={image.previewUrl}
                  alt={`Pratinjau ${image.file.name}`}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  unoptimized
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col gap-3 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] text-muted">
                    {image.file.name}
                  </span>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => removePendingImage(image)}
                    aria-label={`Hapus ${image.file.name} dari pilihan`}
                    className="font-mono text-[10px] uppercase text-amber underline underline-offset-4"
                  >
                    Hapus
                  </button>
                </div>
                <label className="flex flex-col gap-1 text-[11px] text-muted">
                  Catatan kerusakan (opsional)
                  <input
                    value={image.defectLabel}
                    maxLength={120}
                    disabled={isPending}
                    onChange={(event) =>
                      setPendingImages((current) =>
                        current.map((pendingImage) =>
                          pendingImage === image
                            ? { ...pendingImage, defectLabel: event.target.value }
                            : pendingImage,
                        ),
                      )
                    }
                    className="min-h-9 border border-soft-zinc px-2 text-[12px] text-ink outline-none focus-visible:border-cobalt"
                  />
                </label>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="flex min-h-11 cursor-pointer items-center justify-center rounded-xs border border-soft-zinc bg-white px-4 font-mono text-[11px] uppercase tracking-[0.4px] text-ink hover:border-ink">
          Pilih foto
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={isPending}
            className="sr-only"
            onChange={(event) => {
              handleFilesSelected(event.currentTarget.files);
              event.currentTarget.value = "";
            }}
          />
        </label>
        <button
          type="button"
          disabled={isPending || pendingImages.length === 0}
          onClick={uploadImages}
          className="min-h-11 rounded-xs border border-ink bg-ink px-4 font-mono text-[11px] uppercase tracking-[0.4px] text-white hover:border-cobalt hover:bg-cobalt disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Memproses..." : `Unggah ${pendingImages.length} foto`}
        </button>
        <span className="text-[11px] text-muted">
          JPEG, PNG, atau WebP; maksimal 5 MB per foto.
        </span>
      </div>

    </section>
  );
}
