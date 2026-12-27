"use server";

import { requireAdmin } from "@/lib/admin/auth";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/config";
import {
  ProductIdSchema,
  ProductImageIdSchema,
  ProductImageInputSchema,
  ProductInputSchema,
} from "@/lib/validation/product";

export async function createProduct(input: unknown) {
  const product = ProductInputSchema.parse(input);
  if (product.published) {
    throw new Error("Add at least one product photo before publishing.");
  }

  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("products")
    .insert({
      slug: product.slug,
      reference: product.reference,
      title: product.title,
      price: product.price,
      original_price: product.originalPrice,
      category: product.category,
      condition_grade: product.condition,
      usage_duration: product.usageDuration,
      completeness: product.completeness,
      defects_note: product.defectsNote,
      description: product.description,
      location: product.location,
      status: product.status,
      published: product.published,
    })
    .select()
    .single();

  if (error) {
    throw new Error("Failed to create product in Supabase.", { cause: error });
  }

  return data;
}

export async function updateProduct(id: unknown, input: unknown) {
  const productId = ProductIdSchema.parse(id);
  const product = ProductInputSchema.parse(input);
  const { supabase } = await requireAdmin();

  if (product.published) {
    const { count, error: imageCountError } = await supabase
      .from("product_images")
      .select("id", { count: "exact", head: true })
      .eq("product_id", productId);

    if (imageCountError) {
      throw new Error("Unable to verify product photos before publishing.", {
        cause: imageCountError,
      });
    }

    if (count === 0) {
      throw new Error("Add at least one product photo before publishing.");
    }
  }

  const { data, error } = await supabase
    .from("products")
    .update({
      slug: product.slug,
      reference: product.reference,
      title: product.title,
      price: product.price,
      original_price: product.originalPrice,
      category: product.category,
      condition_grade: product.condition,
      usage_duration: product.usageDuration,
      completeness: product.completeness,
      defects_note: product.defectsNote,
      description: product.description,
      location: product.location,
      status: product.status,
      published: product.published,
    })
    .eq("id", productId)
    .select()
    .maybeSingle();

  if (error) {
    throw new Error("Failed to update product in Supabase.", { cause: error });
  }

  if (!data) {
    throw new Error("The product to update does not exist.");
  }

  return data;
}

export async function addProductImage(input: unknown) {
  const image = ProductImageInputSchema.parse(input);
  const { supabase } = await requireAdmin();
  const { data: existingImages, error: lookupError } = await supabase
    .from("product_images")
    .select("id, is_primary")
    .eq("product_id", image.productId);

  if (lookupError) {
    throw new Error("Failed to check existing product photos.", {
      cause: lookupError,
    });
  }

  const isPrimary = image.isPrimary || existingImages.length === 0;
  const { data, error } = await supabase
    .from("product_images")
    .insert({
      product_id: image.productId,
      storage_path: image.storagePath,
      alt_text: image.altText,
      sort_order: image.sortOrder,
      is_primary: isPrimary,
      defect_label: image.defectLabel,
    })
    .select()
    .single();

  if (error) {
    const { error: cleanupError } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .remove([image.storagePath]);

    if (cleanupError) {
      throw new Error(
        "Failed to save product photo metadata and remove its uploaded file.",
        { cause: cleanupError },
      );
    }

    throw new Error("Failed to save product image metadata.", {
      cause: error,
    });
  }

  if (isPrimary) {
    const { error: updateError } = await supabase
      .from("product_images")
      .update({ is_primary: false })
      .eq("product_id", image.productId)
      .neq("id", data.id);

    if (updateError) {
      throw new Error(
        "The photo was saved, but the primary photo selection could not be updated.",
        { cause: updateError },
      );
    }
  }

  return data;
}

export async function setProductImagePrimary(
  productIdInput: unknown,
  imageIdInput: unknown,
) {
  const productId = ProductIdSchema.parse(productIdInput);
  const imageId = ProductImageIdSchema.parse(imageIdInput);
  const { supabase } = await requireAdmin();
  const { data: image, error: lookupError } = await supabase
    .from("product_images")
    .select("id")
    .eq("id", imageId)
    .eq("product_id", productId)
    .maybeSingle();

  if (lookupError) {
    throw new Error("Failed to find the product photo.", {
      cause: lookupError,
    });
  }

  if (!image) {
    throw new Error("The product photo does not exist.");
  }

  const { error: clearError } = await supabase
    .from("product_images")
    .update({ is_primary: false })
    .eq("product_id", productId);

  if (clearError) {
    throw new Error("Failed to clear the current primary photo.", {
      cause: clearError,
    });
  }

  const { error: setError } = await supabase
    .from("product_images")
    .update({ is_primary: true })
    .eq("id", imageId)
    .eq("product_id", productId);

  if (setError) {
    throw new Error("Failed to set the primary product photo.", {
      cause: setError,
    });
  }
}

export async function removeProductImage(
  productIdInput: unknown,
  imageIdInput: unknown,
) {
  const productId = ProductIdSchema.parse(productIdInput);
  const imageId = ProductImageIdSchema.parse(imageIdInput);
  const { supabase } = await requireAdmin();
  const { data: image, error: lookupError } = await supabase
    .from("product_images")
    .select("storage_path, is_primary")
    .eq("id", imageId)
    .eq("product_id", productId)
    .maybeSingle();

  if (lookupError) {
    throw new Error("Failed to find the product photo.", {
      cause: lookupError,
    });
  }

  if (!image) {
    throw new Error("The product photo does not exist.");
  }

  const { data: product, error: productError } = await supabase
    .from("products")
    .select("published")
    .eq("id", productId)
    .single();

  if (productError) {
    throw new Error("Unable to verify product publication status.", {
      cause: productError,
    });
  }

  if (product.published) {
    const { count, error: countError } = await supabase
      .from("product_images")
      .select("id", { count: "exact", head: true })
      .eq("product_id", productId);

    if (countError) {
      throw new Error("Unable to verify the product's remaining photos.", {
        cause: countError,
      });
    }

    if (count === 1) {
      throw new Error(
        "Unpublish this product before removing its last photo.",
      );
    }
  }

  const { error: deleteError } = await supabase
    .from("product_images")
    .delete()
    .eq("id", imageId)
    .eq("product_id", productId);

  if (deleteError) {
    throw new Error("Failed to remove product photo metadata.", {
      cause: deleteError,
    });
  }

  if (image.is_primary) {
    const { data: remainingImages, error: remainingError } = await supabase
      .from("product_images")
      .select("id")
      .eq("product_id", productId)
      .order("sort_order", { ascending: true })
      .limit(1);

    if (remainingError) {
      throw new Error("The photo was removed, but no replacement could be set.", {
        cause: remainingError,
      });
    }

    const nextPrimary = remainingImages[0];
    if (nextPrimary) {
      const { error } = await supabase
        .from("product_images")
        .update({ is_primary: true })
        .eq("id", nextPrimary.id);

      if (error) {
        throw new Error("The photo was removed, but no replacement could be set.", {
          cause: error,
        });
      }
    }
  }

  const { error: storageError } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .remove([image.storage_path]);

  if (storageError) {
    throw new Error(
      "The photo record was removed, but its storage file could not be deleted.",
      { cause: storageError },
    );
  }
}

export async function deleteProduct(idInput: unknown) {
  const productId = ProductIdSchema.parse(idInput);
  const { supabase } = await requireAdmin();
  const { data: images, error: imageError } = await supabase
    .from("product_images")
    .select("storage_path")
    .eq("product_id", productId);

  if (imageError) {
    throw new Error("Failed to load product photos before deletion.", {
      cause: imageError,
    });
  }

  const { data: deletedProduct, error: deleteError } = await supabase
    .from("products")
    .delete()
    .eq("id", productId)
    .select("id")
    .maybeSingle();

  if (deleteError) {
    throw new Error("Failed to delete the product.", { cause: deleteError });
  }

  if (!deletedProduct) {
    throw new Error("The product to delete does not exist.");
  }

  const paths = images.map(({ storage_path }) => storage_path);
  if (paths.length > 0) {
    const { error: storageError } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .remove(paths);

    if (storageError) {
      throw new Error(
        "The product was deleted, but its photo files could not be removed.",
        { cause: storageError },
      );
    }
  }
}
