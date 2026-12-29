"use client";

import { useActionState, useState } from "react";
import type { ComponentProps } from "react";
import { createProductAction, updateProductAction } from "@/app/admin/(panel)/products/actions";
import type { ProductFormState } from "@/lib/admin/types";
import type { AdminProductDetail } from "@/lib/admin/products";
import type {
  ProductCategory,
  ProductCondition,
  ProductStatus,
} from "@/types/product";

const categories: ProductCategory[] = [
  "CAMERA",
  "ELECTRONICS",
  "FASHION",
  "ACCESSORIES",
  "COLLECTIBLES",
];
const conditions: ProductCondition[] = ["LIKE NEW", "EXCELLENT", "GOOD", "FAIR"];
const statuses: ProductStatus[] = [
  "AVAILABLE",
  "BOOKED",
  "SOLD",
  "UNAVAILABLE",
];

type InputFieldProps = ComponentProps<"input"> & {
  label: string;
  error?: string;
};

function InputField({ label, error, className = "", ...props }: InputFieldProps) {
  return (
    <label className="flex flex-col gap-2 text-[13px] font-medium text-ink">
      {label}
      <input
        {...props}
        className={`min-h-11 rounded-xs border border-soft-zinc bg-white px-3 text-[14px] outline-none focus-visible:border-cobalt ${className}`}
      />
      {error ? <span className="text-[12px] font-normal text-amber">{error}</span> : null}
    </label>
  );
}

type SelectFieldProps = ComponentProps<"select"> & {
  label: string;
  error?: string;
  options: readonly string[];
};

function SelectField({
  label,
  error,
  options,
  ...props
}: SelectFieldProps) {
  return (
    <label className="flex flex-col gap-2 text-[13px] font-medium text-ink">
      {label}
      <select
        {...props}
        className="min-h-11 rounded-xs border border-soft-zinc bg-white px-3 text-[13px] text-ink outline-none focus-visible:border-cobalt"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error ? <span className="text-[12px] font-normal text-amber">{error}</span> : null}
    </label>
  );
}

type TextareaFieldProps = ComponentProps<"textarea"> & {
  label: string;
  error?: string;
};

function TextareaField({
  label,
  error,
  ...props
}: TextareaFieldProps) {
  return (
    <label className="flex flex-col gap-2 text-[13px] font-medium text-ink">
      {label}
      <textarea
        {...props}
        className="min-h-28 rounded-xs border border-soft-zinc bg-white px-3 py-2 text-[14px] leading-6 outline-none focus-visible:border-cobalt"
      />
      {error ? <span className="text-[12px] font-normal text-amber">{error}</span> : null}
    </label>
  );
}

export function ProductEditor({
  product,
}: {
  product?: AdminProductDetail;
}) {
  const action = product
    ? (state: ProductFormState, formData: FormData) =>
        updateProductAction(product.id, state, formData)
    : createProductAction;
  const [state, formAction, pending] = useActionState(action, {});
  const values = state.values;
  const initialStatus =
    statuses.find((candidate) => candidate === values?.status) ??
    product?.status ??
    "AVAILABLE";
  const initialPublished = values?.published ?? product?.published ?? false;

  return (
    <ProductEditorForm
      key={`${initialStatus}:${initialPublished}`}
      product={product}
      state={state}
      formAction={formAction}
      pending={pending}
      initialStatus={initialStatus}
      initialPublished={initialPublished}
    />
  );
}

function ProductEditorForm({
  product,
  state,
  formAction,
  pending,
  initialStatus,
  initialPublished,
}: {
  product?: AdminProductDetail;
  state: ProductFormState;
  formAction: (formData: FormData) => void;
  pending: boolean;
  initialStatus: ProductStatus;
  initialPublished: boolean;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [published, setPublished] = useState(initialPublished);
  const values = state.values;
  const errors = state.fieldErrors;
  const canPublish = Boolean(product && product.images.length > 0);

  return (
    <form action={formAction} className="flex flex-col gap-7">
      {state.error ? (
        <p
          role="alert"
          className="border-l-2 border-amber bg-light-zinc px-3 py-2 text-[13px] text-ink"
        >
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p
          role="status"
          className="border-l-2 border-emerald px-3 py-2 text-[13px] text-ink"
        >
          {state.success}
        </p>
      ) : null}
      <section className="grid gap-5 border-b border-soft-zinc pb-7 sm:grid-cols-2">
        <InputField
          name="title"
          label="Nama produk"
          defaultValue={values?.title ?? product?.title ?? ""}
          required
          maxLength={200}
          error={errors?.title?.[0]}
        />
        <InputField
          name="location"
          label="Lokasi"
          defaultValue={
            values?.location ?? product?.location ?? "Lamongan, Indonesia"
          }
          required
          maxLength={200}
          error={errors?.location?.[0]}
        />
      </section>

      {product ? (
        <dl className="grid gap-4 border-b border-soft-zinc pb-7 sm:grid-cols-2">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.5px] text-muted">
              Nomor referensi
            </dt>
            <dd className="mt-1 font-mono text-[13px] text-ink">
              {product.reference}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.5px] text-muted">
              Slug URL
            </dt>
            <dd className="mt-1 break-all font-mono text-[13px] text-ink">
              {product.slug}
            </dd>
          </div>
        </dl>
      ) : null}

      <section className="grid gap-5 border-b border-soft-zinc pb-7 sm:grid-cols-2 lg:grid-cols-3">
        <InputField
          name="price"
          label="Harga jual (Rupiah)"
          type="number"
          min="1"
          step="1"
          defaultValue={values?.price ?? product?.price ?? ""}
          required
          error={errors?.price?.[0]}
        />
        <InputField
          name="originalPrice"
          label="Harga awal (opsional)"
          type="number"
          min="1"
          step="1"
          defaultValue={values?.originalPrice ?? product?.originalPrice ?? ""}
          error={errors?.originalPrice?.[0]}
        />
        <SelectField
          name="category"
          label="Kategori"
          options={categories}
          defaultValue={values?.category ?? product?.category ?? "ELECTRONICS"}
          error={errors?.category?.[0]}
        />
        <SelectField
          name="condition"
          label="Kondisi"
          options={conditions}
          defaultValue={values?.condition ?? product?.condition ?? "GOOD"}
          error={errors?.condition?.[0]}
        />
        <SelectField
          name="status"
          label="Ketersediaan"
          options={statuses}
          value={status}
          onChange={(event) => {
            const nextStatus = statuses.find(
              (candidate) => candidate === event.currentTarget.value,
            );
            if (!nextStatus) return;
            setStatus(nextStatus);
            if (nextStatus === "UNAVAILABLE") setPublished(false);
          }}
          error={errors?.status?.[0]}
        />
        <InputField
          name="usageDuration"
          label="Durasi pemakaian (opsional)"
          defaultValue={values?.usageDuration ?? product?.usageDuration ?? ""}
          maxLength={160}
          error={errors?.usageDuration?.[0]}
        />
      </section>

      <section className="grid gap-5 border-b border-soft-zinc pb-7">
        <TextareaField
          name="description"
          label="Deskripsi"
          defaultValue={values?.description ?? product?.description ?? ""}
          required
          maxLength={8000}
          error={errors?.description?.[0]}
        />
        <TextareaField
          name="completeness"
          label="Kelengkapan (opsional)"
          defaultValue={values?.completeness ?? product?.completeness ?? ""}
          maxLength={2000}
          error={errors?.completeness?.[0]}
        />
        <TextareaField
          name="defectsNote"
          label="Catatan kondisi dan kekurangan (opsional)"
          defaultValue={values?.defectsNote ?? product?.defectsNote ?? ""}
          maxLength={4000}
          error={errors?.defectsNote?.[0]}
        />
      </section>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex items-center gap-3 text-[13px] text-ink">
          <input
            name="published"
            type="checkbox"
            checked={published}
            onChange={(event) => setPublished(event.currentTarget.checked)}
            disabled={status === "UNAVAILABLE" || (!canPublish && !product?.published)}
            className="size-4 accent-cobalt"
          />
          Tampilkan produk di katalog publik (matikan untuk menyembunyikan)
        </label>
        {errors?.published?.[0] ? (
          <p className="text-[12px] text-amber">{errors.published[0]}</p>
        ) : null}
        {status === "UNAVAILABLE" ? (
          <p className="text-[12px] text-muted">
            Produk bermasalah tidak tersedia dan otomatis disembunyikan dari
            katalog.
          </p>
        ) : null}
        {!canPublish ? (
          <p className="text-[12px] text-muted">
            Tambahkan minimal satu foto sebelum produk bisa dipublikasikan.
          </p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center justify-center rounded-xs border border-ink bg-ink px-5 font-mono text-[12px] uppercase tracking-[0.5px] text-white transition-colors hover:border-cobalt hover:bg-cobalt disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : product ? "Simpan perubahan" : "Buat produk"}
        </button>
      </div>
      {!product ? (
        <p className="text-[12px] leading-5 text-muted">
          Setelah produk tersimpan, kamu bisa menambahkan dan mengatur foto di halaman edit.
        </p>
      ) : null}
    </form>
  );
}
