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
} from "@/lib/admin/types";

function revalidateCatalog() {
  revalidatePath("/");
  revalidatePath("/products/[slug]", "page");
}

function formDataToProductInput(formData: FormData) {
  const optionalString = (name: string) => {
    const value = String(formData.get(name) ?? "").trim();
    return value.length > 0 ? value : null;
  };
  const originalPrice = String(formData.get("originalPrice") ?? "").trim();

  return {
    slug: String(formData.get("slug") ?? ""),
    reference: String(formData.get("reference") ?? ""),
    title: String(formData.get("title") ?? ""),
    price: Number(formData.get("price")),
    originalPrice: originalPrice.length > 0 ? Number(originalPrice) : null,
    category: String(formData.get("category") ?? ""),
    condition: String(formData.get("condition") ?? ""),
    usageDuration: optionalString("usageDuration"),
    completeness: optionalString("completeness"),
    defectsNote: optionalString("defectsNote"),
    description: String(formData.get("description") ?? ""),
    location: String(formData.get("location") ?? ""),
    status: String(formData.get("status") ?? ""),
    published: formData.get("published") === "on",
  };
}

export async function createProductAction(
  _previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const result = ProductInputSchema.safeParse(formDataToProductInput(formData));

  if (!result.success) {
    return {
      error: "Periksa kembali data produk.",
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  let product;
  try {
    product = await createProduct(result.data);
  } catch (error) {
    if (error instanceof Error) {
      return { error: error.message };
    }
    throw error;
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
  const idResult = ProductIdSchema.safeParse(productId);
  if (!idResult.success) {
    return { error: "ID produk tidak valid." };
  }

  const result = ProductInputSchema.safeParse(formDataToProductInput(formData));
  if (!result.success) {
    return {
      error: "Periksa kembali data produk.",
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  try {
    await updateProduct(idResult.data, result.data);
  } catch (error) {
    if (error instanceof Error) {
      return { error: error.message };
    }
    throw error;
  }

  revalidateCatalog();
  revalidatePath("/admin", "layout");
  return { success: "Perubahan produk berhasil disimpan." };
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
    if (error instanceof Error) {
      return { error: error.message };
    }
    throw error;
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
