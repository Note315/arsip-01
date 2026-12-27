import type {
  ProductCategory,
  ProductCondition,
  ProductStatus,
} from "@/types/product";

export type Database = {
  public: {
    Tables: {
      products: {
        Row: {
          id: string;
          slug: string;
          reference: string;
          title: string;
          price: number;
          original_price: number | null;
          category: ProductCategory;
          condition_grade: ProductCondition;
          usage_duration: string | null;
          completeness: string | null;
          defects_note: string | null;
          description: string;
          location: string;
          status: ProductStatus;
          published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          reference: string;
          title: string;
          price: number;
          original_price?: number | null;
          category: ProductCategory;
          condition_grade: ProductCondition;
          usage_duration?: string | null;
          completeness?: string | null;
          defects_note?: string | null;
          description: string;
          location: string;
          status?: ProductStatus;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          reference?: string;
          title?: string;
          price?: number;
          original_price?: number | null;
          category?: ProductCategory;
          condition_grade?: ProductCondition;
          usage_duration?: string | null;
          completeness?: string | null;
          defects_note?: string | null;
          description?: string;
          location?: string;
          status?: ProductStatus;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          storage_path: string;
          alt_text: string;
          sort_order: number;
          is_primary: boolean;
          defect_label: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          storage_path: string;
          alt_text: string;
          sort_order?: number;
          is_primary?: boolean;
          defect_label?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          storage_path?: string;
          alt_text?: string;
          sort_order?: number;
          is_primary?: boolean;
          defect_label?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      product_condition: ProductCondition;
      product_status: ProductStatus;
    };
    CompositeTypes: Record<string, never>;
  };
};
