import type {
  ProductCategory,
  ProductCondition,
  ProductReviewStatus,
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
          review_status: ProductReviewStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug?: string;
          reference?: string;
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
          review_status?: ProductReviewStatus;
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
          review_status?: ProductReviewStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      product_submission_contacts: {
        Row: {
          product_id: string;
          submitter_name: string;
          whatsapp_number: string;
          email: string | null;
          submitted_at: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
        };
        Insert: {
          product_id: string;
          submitter_name: string;
          whatsapp_number: string;
          email?: string | null;
          submitted_at?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
        };
        Update: {
          product_id?: string;
          submitter_name?: string;
          whatsapp_number?: string;
          email?: string | null;
          submitted_at?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "product_submission_contacts_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: true;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      product_submission_drafts: {
        Row: {
          id: string;
          product_id: string;
          token_hash: string;
          ip_hash: string;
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
          submitter_name: string;
          whatsapp_number: string;
          email: string | null;
          expected_photo_count: number;
          created_at: string;
          expires_at: string;
        };
        Insert: {
          id: string;
          product_id: string;
          token_hash: string;
          ip_hash: string;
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
          submitter_name: string;
          whatsapp_number: string;
          email?: string | null;
          expected_photo_count: number;
          created_at?: string;
          expires_at: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          token_hash?: string;
          ip_hash?: string;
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
          submitter_name?: string;
          whatsapp_number?: string;
          email?: string | null;
          expected_photo_count?: number;
          created_at?: string;
          expires_at?: string;
        };
        Relationships: [];
      };
      product_submission_uploads: {
        Row: {
          draft_id: string;
          slot: number;
          storage_path: string;
          content_type: string;
          uploaded_at: string | null;
        };
        Insert: {
          draft_id: string;
          slot: number;
          storage_path: string;
          content_type: string;
          uploaded_at?: string | null;
        };
        Update: {
          draft_id?: string;
          slot?: number;
          storage_path?: string;
          content_type?: string;
          uploaded_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "product_submission_uploads_draft_id_fkey";
            columns: ["draft_id"];
            isOneToOne: false;
            referencedRelation: "product_submission_drafts";
            referencedColumns: ["id"];
          },
        ];
      };
      product_submission_rate_limits: {
        Row: {
          ip_hash: string;
          hour_window: string;
          hour_count: number;
          day_window: string;
          day_count: number;
          updated_at: string;
        };
        Insert: {
          ip_hash: string;
          hour_window: string;
          hour_count: number;
          day_window: string;
          day_count: number;
          updated_at?: string;
        };
        Update: {
          ip_hash?: string;
          hour_window?: string;
          hour_count?: number;
          day_window?: string;
          day_count?: number;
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
    Functions: {
      review_product_submission: {
        Args: {
          p_product_id: string;
          p_review_status: ProductReviewStatus;
        };
        Returns: undefined;
      };
      consume_product_submission_rate_limit: {
        Args: { p_ip_hash: string };
        Returns: boolean;
      };
      finalize_product_submission: {
        Args: {
          p_draft_id: string;
          p_token_hash: string;
          p_ip_hash: string;
        };
        Returns: Array<{
          product_id: string;
          slug: string;
          reference: string;
        }>;
      };
    };
    Enums: {
      product_condition: ProductCondition;
      product_status: ProductStatus;
      product_review_status: ProductReviewStatus;
    };
    CompositeTypes: Record<string, never>;
  };
};
