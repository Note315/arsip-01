import "server-only";

import type { Product } from "@/types/product";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/config";
import { createPublicSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import type { SupabaseClient } from "@supabase/supabase-js";
import { formatRupiah } from "@/lib/utils/currency";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type ProductImageRow = Database["public"]["Tables"]["product_images"]["Row"];
type ProductRowWithImages = ProductRow & {
  product_images: ProductImageRow[];
};

const placeholderImage = "/images/product-placeholder.svg";

async function mapProduct(
  row: ProductRowWithImages,
  supabase: SupabaseClient<Database>,
): Promise<Product> {
  const orderedImages = [...row.product_images]
    .sort((a, b) => {
      if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
      return a.sort_order - b.sort_order;
    });
  const imageResults = await Promise.all(
    orderedImages.map((image) =>
      supabase.storage
        .from(PRODUCT_IMAGES_BUCKET)
        .createSignedUrl(image.storage_path, 60 * 60),
    ),
  );
  const images = imageResults.map(({ data, error }) => {
    if (error) {
      throw new Error("Failed to create a temporary product image URL.", {
        cause: error,
      });
    }

    return data.signedUrl;
  });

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
    image: images[0] ?? placeholderImage,
    images: images.length > 0 ? images : [placeholderImage],
    order: Date.parse(row.created_at),
  };
}

export async function getProducts(): Promise<Product[]> {
  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .select("*, product_images(*)")
    .eq("published", true)
    .eq("review_status", "APPROVED")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Failed to load the published product catalog.", {
      cause: error,
    });
  }

  return Promise.all(data.map((row) => mapProduct(row, supabase)));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .select("*, product_images(*)")
    .eq("slug", slug)
    .eq("published", true)
    .eq("review_status", "APPROVED")
    .maybeSingle();

  if (error) {
    throw new Error("Failed to load the requested product.", { cause: error });
  }

  return data ? mapProduct(data, supabase) : null;
}

export { formatRupiah };
