import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAdmin } from "@/lib/admin/auth";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/config";
import type { Database } from "@/types/database";
import type { Product } from "@/types/product";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type ProductImageRow = Database["public"]["Tables"]["product_images"]["Row"];
type SubmissionContactRow =
  Database["public"]["Tables"]["product_submission_contacts"]["Row"];
type ProductRowWithImages = ProductRow & {
  product_images: ProductImageRow[];
};

const placeholderImage = "/images/product-placeholder.svg";

export type AdminProductSummary = Pick<
  Product,
  | "id"
  | "slug"
  | "title"
  | "price"
  | "category"
  | "condition"
  | "status"
  | "reference"
> & {
  published: boolean;
  image: string;
};

export type AdminProductImage = Pick<
  ProductImageRow,
  "id" | "storage_path" | "alt_text" | "sort_order" | "is_primary" | "defect_label"
> & {
  url: string;
};

export type AdminProductDetail = Omit<Product, "image" | "images"> & {
  published: boolean;
  images: AdminProductImage[];
};

export type AdminSubmissionSummary = {
  id: string;
  title: string;
  reference: string;
  price: number;
  category: Product["category"];
  submittedAt: string;
  submitterName: string;
  image: string;
};

export type AdminSubmissionDetail = {
  product: Omit<Product, "image" | "images">;
  submitter: SubmissionContactRow;
  images: AdminProductImage[];
};

function orderedImages(images: ProductImageRow[]) {
  return [...images].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return a.sort_order - b.sort_order;
  });
}

async function signImageUrl(
  supabase: SupabaseClient<Database>,
  storagePath: string,
) {
  const { data, error } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .createSignedUrl(storagePath, 60 * 60);

  if (error) {
    throw new Error("Failed to create a temporary admin image URL.", {
      cause: error,
    });
  }

  return data.signedUrl;
}

function toProduct(row: ProductRowWithImages): Omit<Product, "image" | "images"> {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    price: row.price,
    originalPrice: row.original_price,
    category: row.category,
    condition: row.condition_grade,
    usageDuration: row.usage_duration,
    completeness: row.completeness,
    defectsNote: row.defects_note,
    description: row.description,
    location: row.location,
    status: row.status,
    reference: row.reference,
    order: Date.parse(row.created_at),
  };
}

export async function getAdminProducts(): Promise<AdminProductSummary[]> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("products")
    .select("*, product_images(*)")
    .eq("review_status", "APPROVED")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Failed to load the admin product inventory.", {
      cause: error,
    });
  }

  return Promise.all(
    data.map(async (row) => {
      const image = orderedImages(row.product_images)[0];

      return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        price: row.price,
        category: row.category,
        condition: row.condition_grade,
        status: row.status,
        reference: row.reference,
        published: row.published,
        image: image
          ? await signImageUrl(supabase, image.storage_path)
          : placeholderImage,
      };
    }),
  );
}

export async function getAdminProductById(
  id: string,
): Promise<AdminProductDetail | null> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("products")
    .select("*, product_images(*)")
    .eq("id", id)
    .eq("review_status", "APPROVED")
    .maybeSingle();

  if (error) {
    throw new Error("Failed to load the admin product.", { cause: error });
  }

  if (!data) {
    return null;
  }

  const row = data;
  const images = await Promise.all(
    orderedImages(row.product_images).map(async (image) => ({
      id: image.id,
      storage_path: image.storage_path,
      alt_text: image.alt_text,
      sort_order: image.sort_order,
      is_primary: image.is_primary,
      defect_label: image.defect_label,
      url: await signImageUrl(supabase, image.storage_path),
    })),
  );

  return {
    ...toProduct(row),
    published: row.published,
    images,
  };
}

async function getSubmissionContacts(
  supabase: SupabaseClient<Database>,
  productIds: string[],
) {
  const { data, error } = await supabase
    .from("product_submission_contacts")
    .select("*")
    .in("product_id", productIds);

  if (error) {
    throw new Error("Failed to load product submission contact details.", {
      cause: error,
    });
  }

  return new Map(data.map((contact) => [contact.product_id, contact]));
}

export async function getPendingProductSubmissions(): Promise<
  AdminSubmissionSummary[]
> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("products")
    .select("*, product_images(*)")
    .eq("review_status", "PENDING")
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error("Failed to load pending product submissions.", { cause: error });
  }

  if (data.length === 0) return [];

  const contacts = await getSubmissionContacts(
    supabase,
    data.map((product) => product.id),
  );

  return Promise.all(
    data.map(async (product) => {
      const contact = contacts.get(product.id);
      const image = orderedImages(product.product_images)[0];

      if (!contact || !image) {
        throw new Error(
          `Pending submission ${product.id} is missing contact details or photos.`,
        );
      }

      return {
        id: product.id,
        title: product.title,
        reference: product.reference,
        price: product.price,
        category: product.category,
        submittedAt: contact.submitted_at,
        submitterName: contact.submitter_name,
        image: await signImageUrl(supabase, image.storage_path),
      };
    }),
  );
}

export async function getPendingProductSubmission(
  id: string,
): Promise<AdminSubmissionDetail | null> {
  const { supabase } = await requireAdmin();
  const { data: product, error: productError } = await supabase
    .from("products")
    .select("*, product_images(*)")
    .eq("id", id)
    .eq("review_status", "PENDING")
    .maybeSingle();

  if (productError) {
    throw new Error("Failed to load the pending product submission.", {
      cause: productError,
    });
  }

  if (!product) return null;

  const { data: submitter, error: submitterError } = await supabase
    .from("product_submission_contacts")
    .select("*")
    .eq("product_id", product.id)
    .maybeSingle();

  if (submitterError) {
    throw new Error("Failed to load product submitter details.", {
      cause: submitterError,
    });
  }

  if (!submitter || product.product_images.length === 0) {
    throw new Error(
      `Pending submission ${product.id} is missing contact details or photos.`,
    );
  }

  const images = await Promise.all(
    orderedImages(product.product_images).map(async (image) => ({
      id: image.id,
      storage_path: image.storage_path,
      alt_text: image.alt_text,
      sort_order: image.sort_order,
      is_primary: image.is_primary,
      defect_label: image.defect_label,
      url: await signImageUrl(supabase, image.storage_path),
    })),
  );

  return {
    product: toProduct(product),
    submitter,
    images,
  };
}
