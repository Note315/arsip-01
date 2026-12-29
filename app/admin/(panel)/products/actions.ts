"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  addProductImage,
  deleteProduct,
  removeProductImage,
  setProductImagePrimary,
  updateProduct,
  createProduct,
} from "@/lib/products/mutations";
import {
  ProductIdSchema,
  ProductInputSchema,
  ProductImageIdSchema,
} from "@/lib/validation/product";
import type {
  AdminMutationState,
  ProductFormState,
  ProductFormValues,
} from "@/lib/admin/types";
import { getAdminActionErrorMessage } from "@/lib/admin/errors";
import { requireAdmin } from "@/lib/admin/auth";
import type { ProductReviewStatus } from "@/types/product";

function revalidateCatalog() {
  revalidatePath("/");
  revalidatePath("/products/[slug]", "page");
}

function formDataToProductValues(formData: FormData): ProductFormValues {
  return {
    title: String(formData.get("title") ?? ""),
    price: String(formData.get("price") ?? ""),
    originalPrice: String(formData.get("originalPrice") ?? ""),
    category: String(formData.get("category") ?? ""),
    condition: String(formData.get("condition") ?? ""),
    usageDuration: String(formData.get("usageDuration") ?? ""),
    completeness: String(formData.get("completeness") ?? ""),
    defectsNote: String(formData.get("defectsNote") ?? ""),
    description: String(formData.get("description") ?? ""),
    location: String(formData.get("location") ?? ""),
    status: String(formData.get("status") ?? ""),
    published: formData.get("published") === "on",
  };
}

function productValuesToInput(values: ProductFormValues) {
  const optionalString = (input: string) => {
    const value = input.trim();
    return value.length > 0 ? value : null;
  };
  const originalPrice = values.originalPrice.trim();

  return {
    title: values.title,
    price: Number(values.price),
    originalPrice: originalPrice.length > 0 ? Number(originalPrice) : null,
    category: values.category,
    condition: values.condition,
    usageDuration: optionalString(values.usageDuration),
    completeness: optionalString(values.completeness),
    defectsNote: optionalString(values.defectsNote),
    description: values.description,
    location: values.location,
    status: values.status,
    published: values.published,
  };
}

export async function createProductAction(
  _previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const values = formDataToProductValues(formData);
  const result = ProductInputSchema.safeParse(productValuesToInput(values));

  if (!result.success) {
    return {
      error:
        Object.values(result.error.flatten().fieldErrors).flat()[0] ??
        "Periksa kembali data produk.",
      fieldErrors: result.error.flatten().fieldErrors,
      values,
    };
  }

  let product;
  try {
    product = await createProduct(result.data);
  } catch (error) {
    return {
      error: getAdminActionErrorMessage(
        error,
        "Gagal membuat produk. Silakan coba lagi.",
      ),
      values,
    };
  }

  revalidateCatalog();
  revalidatePath("/admin", "layout");
  redirect(`/admin/products/${product.id}/edit?created=1`);
}

export async function updateProductAction(
  productId: string,
  _previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const values = formDataToProductValues(formData);
  const idResult = ProductIdSchema.safeParse(productId);
  if (!idResult.success) {
    return { error: "ID produk tidak valid.", values };
  }

  const result = ProductInputSchema.safeParse(productValuesToInput(values));
  if (!result.success) {
    return {
      error:
        Object.values(result.error.flatten().fieldErrors).flat()[0] ??
        "Periksa kembali data produk.",
      fieldErrors: result.error.flatten().fieldErrors,
      values,
    };
  }

  try {
    await updateProduct(idResult.data, result.data);
  } catch (error) {
    return {
      error: getAdminActionErrorMessage(
        error,
        "Gagal menyimpan perubahan produk. Silakan coba lagi.",
      ),
      values,
    };
  }

  revalidateCatalog();
  revalidatePath("/admin", "layout");
  return {
    success: "Perubahan produk berhasil disimpan.",
    values,
  };
}

export async function deleteProductAction(
  productId: string,
): Promise<AdminMutationState> {
  const idResult = ProductIdSchema.safeParse(productId);
  if (!idResult.success) {
    return { error: "ID produk tidak valid." };
  }

  try {
    await deleteProduct(idResult.data);
  } catch (error) {
    if (error instanceof Error) {
      return { error: error.message };
    }
    throw error;
  }

  revalidateCatalog();
  revalidatePath("/admin", "layout");
  return { success: "Produk berhasil dihapus." };
}

export async function addProductImageAction(
  input: {
    productId: string;
    storagePath: string;
    altText: string;
    sortOrder: number;
    isPrimary: boolean;
    defectLabel: string | null;
  },
): Promise<AdminMutationState> {
  try {
    await addProductImage(input);
  } catch (error) {
    return {
      error: getAdminActionErrorMessage(
        error,
        "Gagal menyimpan foto produk. Silakan coba lagi.",
      ),
    };
  }

  revalidatePath("/admin", "layout");
  revalidateCatalog();
  return { success: "Foto berhasil ditambahkan." };
}

export async function setProductImagePrimaryAction(
  productId: string,
  imageId: string,
): Promise<AdminMutationState> {
  const productResult = ProductIdSchema.safeParse(productId);
  const imageResult = ProductImageIdSchema.safeParse(imageId);

  if (!productResult.success || !imageResult.success) {
    return { error: "ID foto tidak valid." };
  }

  try {
    await setProductImagePrimary(productResult.data, imageResult.data);
  } catch (error) {
    if (error instanceof Error) {
      return { error: error.message };
    }
    throw error;
  }

  revalidatePath("/admin", "layout");
  revalidateCatalog();
  return { success: "Foto utama berhasil diperbarui." };
}

export async function removeProductImageAction(
  productId: string,
  imageId: string,
): Promise<AdminMutationState> {
  const productResult = ProductIdSchema.safeParse(productId);
  const imageResult = ProductImageIdSchema.safeParse(imageId);

  if (!productResult.success || !imageResult.success) {
    return { error: "ID foto tidak valid." };
  }

  try {
    await removeProductImage(productResult.data, imageResult.data);
  } catch (error) {
    if (error instanceof Error) {
      return { error: error.message };
    }
    throw error;
  }

  revalidatePath("/admin", "layout");
  revalidateCatalog();
  return { success: "Foto berhasil dihapus." };
}

export async function reviewProductSubmissionAction(
  productId: string,
  reviewStatus: ProductReviewStatus,
) {
  const idResult = ProductIdSchema.safeParse(productId);
  if (
    !idResult.success ||
    (reviewStatus !== "APPROVED" && reviewStatus !== "REJECTED")
  ) {
    throw new Error("Data pengajuan tidak valid.");
  }

  const { supabase } = await requireAdmin();
  const { error } = await supabase.rpc("review_product_submission", {
    p_product_id: idResult.data,
    p_review_status: reviewStatus,
  });

  if (error) {
    throw new Error("Gagal memperbarui status peninjauan pengajuan.", {
      cause: error,
    });
  }

  revalidatePath("/admin", "layout");
  revalidatePath("/admin/submissions");
  redirect(`/admin/submissions?reviewed=${reviewStatus.toLowerCase()}`);
}
