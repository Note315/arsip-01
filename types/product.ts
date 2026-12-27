export type ProductCategory =
  | "CAMERA"
  | "ELECTRONICS"
  | "FASHION"
  | "ACCESSORIES"
  | "COLLECTIBLES";

export type ProductCondition = "LIKE NEW" | "EXCELLENT" | "GOOD" | "FAIR";

export type ProductStatus = "AVAILABLE" | "BOOKED" | "SOLD" | "UNAVAILABLE";

export type ProductReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

export type Product = {
  id: string;
  slug: string;
  title: string;
  price: number;
  originalPrice: number | null;
  category: ProductCategory;
  condition: ProductCondition;
  usageDuration: string | null;
  completeness: string | null;
  defectsNote: string | null;
  description: string;
  location: string;
  status: ProductStatus;
  reference: string;
  image: string;
  images: string[];
  order: number;
};
