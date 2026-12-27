"use client";

import { useCallback, useRef, useState, useTransition } from "react";
import {
  cancelProductSubmissionDraft,
  createProductSubmissionDraft,
  finalizeProductSubmission,
} from "@/app/submit-product/actions";
import {
  MAX_PRODUCT_IMAGE_SIZE_BYTES,
  MAX_PRODUCT_SUBMISSION_PHOTOS,
  PRODUCT_IMAGE_MIME_TYPES,
} from "@/lib/supabase/config";
import { SubmissionTurnstile } from "@/components/product/submission-turnstile";
import type {
  SubmissionCompleteResult,
  SubmissionStartResult,
} from "@/lib/submissions/types";
import type { ProductCategory, ProductCondition } from "@/types/product";

const categories: ProductCategory[] = [
  "CAMERA",
  "ELECTRONICS",
  "FASHION",
  "ACCESSORIES",
  "COLLECTIBLES",
];

const conditions: ProductCondition[] = [
  "LIKE NEW",
  "EXCELLENT",
  "GOOD",
  "FAIR",
];

function readActionError(
  result: SubmissionStartResult | SubmissionCompleteResult,
) {
  return result.ok ? null : result.error;
}

export function ProductSubmissionForm({ siteKey }: { siteKey: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileGeneration, setTurnstileGeneration] = useState(0);
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[] | undefined>
  >({});
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const updateTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  function resetTurnstile() {
    setTurnstileToken("");
    setTurnstileGeneration((generation) => generation + 1);
  }

  function chooseFiles(fileList: FileList | null) {
    const selectedFiles = Array.from(fileList ?? []);
    setError(null);

    if (selectedFiles.length > MAX_PRODUCT_SUBMISSION_PHOTOS) {
      setFiles([]);
      setError(`Pilih maksimal ${MAX_PRODUCT_SUBMISSION_PHOTOS} foto.`);
      return;
    }

    const invalidFile = selectedFiles.find(
      (file) =>
        file.size === 0 ||
        file.size > MAX_PRODUCT_IMAGE_SIZE_BYTES ||
        !PRODUCT_IMAGE_MIME_TYPES.some((mime) => mime === file.type),
    );

    if (invalidFile) {
      setFiles([]);
      setError("Foto harus JPEG, PNG, atau WebP dengan ukuran maksimal 5 MB.");
      return;
    }

    setFiles(selectedFiles);
    setFieldErrors((current) => ({ ...current, photoCount: undefined }));
  }

  async function cleanupDraft(draftId: string, token: string) {
    try {
      const result = await cancelProductSubmissionDraft(draftId, token);
      if (!result.ok) {
        setError(
          "Pengajuan tidak selesai. File sementara akan dibersihkan otomatis.",
        );
        return false;
      }
      return true;
    } catch (cleanupError) {
      console.error("Product submission cleanup failed.", cleanupError);
      setError(
        "Pengajuan tidak selesai. File sementara akan dibersihkan otomatis.",
      );
      return false;
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFieldErrors({});
    setReference(null);

    const form = formRef.current;
    if (!form) return;
    if (files.length === 0) {
      setFieldErrors({ photoCount: ["Tambahkan minimal satu foto produk."] });
      return;
    }

    startTransition(async () => {
      let draft: Extract<SubmissionStartResult, { ok: true }> | null = null;

      try {
        const formData = new FormData(form);
        const originalPriceValue = String(formData.get("originalPrice") ?? "").trim();
        const startResult = await createProductSubmissionDraft({
          title: String(formData.get("title") ?? ""),
          price: Number(formData.get("price")),
          originalPrice:
            originalPriceValue.length > 0 ? Number(originalPriceValue) : null,
          category: String(formData.get("category") ?? ""),
          condition: String(formData.get("condition") ?? ""),
          usageDuration: optionalValue(formData, "usageDuration"),
          completeness: optionalValue(formData, "completeness"),
          defectsNote: optionalValue(formData, "defectsNote"),
          description: String(formData.get("description") ?? ""),
          location: String(formData.get("location") ?? ""),
          submitterName: String(formData.get("submitterName") ?? ""),
          whatsappNumber: String(formData.get("whatsappNumber") ?? ""),
          email: String(formData.get("email") ?? ""),
          photoCount: files.length,
          turnstileToken,
          honeypot: String(formData.get("website") ?? ""),
        });

        if (!startResult.ok) {
          setError(readActionError(startResult));
          setFieldErrors(startResult.fieldErrors ?? {});
          resetTurnstile();
          return;
        }

        draft = startResult;

        for (const [slot, file] of files.entries()) {
          const response = await fetch("/api/product-submissions/uploads", {
            method: "PUT",
            headers: {
              "content-type": file.type,
              "x-submission-draft": draft.draftId,
              "x-submission-token": draft.token,
              "x-submission-slot": String(slot),
            },
            body: file,
          });

          if (!response.ok) {
            const result: unknown = await response.json();
            const message =
              typeof result === "object" &&
              result !== null &&
              "error" in result &&
              typeof result.error === "string"
                ? result.error
                : "Foto gagal diunggah.";
            throw new Error(message);
          }
        }

        const completeResult = await finalizeProductSubmission(
          draft.draftId,
          draft.token,
        );

        if (!completeResult.ok) {
          const cleaned = await cleanupDraft(draft.draftId, draft.token);
          if (cleaned) setError(readActionError(completeResult));
          resetTurnstile();
          return;
        }

        setReference(completeResult.reference);
        setFiles([]);
        resetTurnstile();
        formRef.current?.reset();
      } catch (submissionError) {
        const cleaned = draft
          ? await cleanupDraft(draft.draftId, draft.token)
          : true;
        resetTurnstile();

        if (cleaned && submissionError instanceof Error) {
          setError(submissionError.message);
        } else if (cleaned) {
          throw submissionError;
        }
      }
    });
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="flex flex-col gap-8 border border-soft-zinc bg-white p-5 sm:p-8"
      noValidate
    >
      {reference ? (
        <section
          role="status"
          className="border-l-2 border-emerald bg-paper px-4 py-3"
        >
          <p className="text-[14px] font-medium text-ink">
            Pengajuan berhasil dikirim untuk ditinjau.
          </p>
          <p className="mt-1 font-mono text-[12px] text-muted">
            NOMOR REFERENSI: {reference}
          </p>
          <p className="mt-2 text-[12px] text-muted">
            Simpan nomor ini untuk komunikasi terkait pengajuan.
          </p>
        </section>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          name="title"
          label="Nama produk"
          required
          maxLength={200}
          errors={fieldErrors.title}
        />
        <label className="flex flex-col gap-2 text-[13px] font-medium text-ink">
          Kategori
          <select
            name="category"
            defaultValue="ELECTRONICS"
            required
            className="min-h-11 rounded-xs border border-soft-zinc bg-white px-3 text-[13px] outline-none focus-visible:border-cobalt"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <FieldError errors={fieldErrors.category} />
        </label>
        <TextField
          name="price"
          label="Harga jual (Rupiah)"
          type="number"
          min="1"
          step="1"
          required
          errors={fieldErrors.price}
        />
        <TextField
          name="originalPrice"
          label="Harga awal (opsional)"
          type="number"
          min="1"
          step="1"
          errors={fieldErrors.originalPrice}
        />
        <label className="flex flex-col gap-2 text-[13px] font-medium text-ink">
          Kondisi produk
          <select
            name="condition"
            defaultValue="GOOD"
            required
            className="min-h-11 rounded-xs border border-soft-zinc bg-white px-3 text-[13px] outline-none focus-visible:border-cobalt"
          >
            {conditions.map((condition) => (
              <option key={condition} value={condition}>
                {condition}
              </option>
            ))}
          </select>
          <FieldError errors={fieldErrors.condition} />
        </label>
        <TextField
          name="usageDuration"
          label="Durasi pemakaian (opsional)"
          maxLength={160}
          errors={fieldErrors.usageDuration}
        />
        <TextField
          name="location"
          label="Lokasi"
          required
          maxLength={200}
          defaultValue="Lamongan, Indonesia"
          errors={fieldErrors.location}
        />
        <TextField
          name="submitterName"
          label="Nama kamu"
          required
          maxLength={120}
          autoComplete="name"
          errors={fieldErrors.submitterName}
        />
        <TextField
          name="whatsappNumber"
          label="Nomor WhatsApp"
          required
          maxLength={32}
          autoComplete="tel"
          placeholder="+62 812..."
          errors={fieldErrors.whatsappNumber}
        />
        <TextField
          name="email"
          label="Email (opsional)"
          type="email"
          maxLength={320}
          autoComplete="email"
          errors={fieldErrors.email}
        />
      </div>

      <div className="flex flex-col gap-5 border-t border-soft-zinc pt-7">
        <TextAreaField
          name="description"
          label="Deskripsi produk"
          required
          maxLength={8000}
          errors={fieldErrors.description}
        />
        <TextAreaField
          name="completeness"
          label="Kelengkapan dan aksesori (opsional)"
          maxLength={2000}
          errors={fieldErrors.completeness}
        />
        <TextAreaField
          name="defectsNote"
          label="Catatan kondisi dan kekurangan (opsional)"
          maxLength={4000}
          errors={fieldErrors.defectsNote}
        />
      </div>

      <section className="flex flex-col gap-3 border-t border-soft-zinc pt-7">
        <label className="flex flex-col gap-2 text-[13px] font-medium text-ink">
          Foto produk
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            required
            onChange={(event) => chooseFiles(event.currentTarget.files)}
            className="block min-h-11 w-full border border-soft-zinc bg-white text-[13px] file:mr-4 file:min-h-11 file:border-0 file:bg-light-zinc file:px-4 file:font-mono file:text-[11px] file:uppercase"
          />
        </label>
        <p className="text-[12px] text-muted">
          Pilih 1–{MAX_PRODUCT_SUBMISSION_PHOTOS} foto JPEG, PNG, atau WebP;
          maksimal 5 MB per foto.
        </p>
        {files.length > 0 ? (
          <ul className="flex flex-col gap-1 text-[12px] text-muted">
            {files.map((file, index) => (
              <li key={`${file.name}-${file.size}-${index}`}>
                {file.name} · {(file.size / (1024 * 1024)).toFixed(1)} MB
              </li>
            ))}
          </ul>
        ) : null}
        <FieldError errors={fieldErrors.photoCount} />
      </section>

      <section className="flex flex-col gap-3 border-t border-soft-zinc pt-7">
        <p className="font-mono text-[10px] uppercase tracking-[0.5px] text-muted">
          Verifikasi keamanan
        </p>
        <SubmissionTurnstile
          key={turnstileGeneration}
          siteKey={siteKey}
          onTokenChange={updateTurnstileToken}
        />
      </section>

      <label
        aria-hidden="true"
        className="pointer-events-none absolute -left-[10000px] size-px overflow-hidden"
      >
        Website
        <input
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </label>

      {error ? (
        <p role="alert" className="border-l-2 border-amber px-3 py-2 text-[13px] text-ink">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending || !siteKey || !turnstileToken}
        className="inline-flex min-h-12 items-center justify-center border border-ink bg-ink px-5 font-mono text-[12px] uppercase tracking-[0.5px] text-white transition-colors hover:border-cobalt hover:bg-cobalt disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Mengirim pengajuan..." : "Kirim untuk ditinjau"}
      </button>
      <p className="text-[11px] leading-5 text-muted">
        Barang tidak langsung tampil di katalog. Tim ARSIP.01 akan meninjau
        informasi dan foto sebelum memberi kabar.
      </p>
    </form>
  );
}

function optionalValue(formData: FormData, name: string) {
  const value = String(formData.get(name) ?? "").trim();
  return value.length > 0 ? value : null;
}

function TextField({
  name,
  label,
  errors,
  ...props
}: React.ComponentProps<"input"> & {
  name: string;
  label: string;
  errors?: string[];
}) {
  return (
    <label className="flex flex-col gap-2 text-[13px] font-medium text-ink">
      {label}
      <input
        {...props}
        name={name}
        className="min-h-11 rounded-xs border border-soft-zinc bg-white px-3 text-[14px] outline-none focus-visible:border-cobalt"
      />
      <FieldError errors={errors} />
    </label>
  );
}

function TextAreaField({
  name,
  label,
  errors,
  ...props
}: React.ComponentProps<"textarea"> & {
  name: string;
  label: string;
  errors?: string[];
}) {
  return (
    <label className="flex flex-col gap-2 text-[13px] font-medium text-ink">
      {label}
      <textarea
        {...props}
        name={name}
        className="min-h-28 rounded-xs border border-soft-zinc bg-white px-3 py-2 text-[14px] leading-6 outline-none focus-visible:border-cobalt"
      />
      <FieldError errors={errors} />
    </label>
  );
}

function FieldError({ errors }: { errors?: string[] }) {
  return errors?.[0] ? (
    <span className="text-[12px] font-normal text-amber">{errors[0]}</span>
  ) : null;
}
