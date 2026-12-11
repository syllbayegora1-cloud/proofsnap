export type TestimonialStatus = "pending" | "approved" | "hidden";

export interface Database {
  public: {
    Tables: {
      workspaces: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          slug: string;
          is_pro: boolean;
          pro_expires_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          slug: string;
          is_pro?: boolean;
          pro_expires_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          slug?: string;
          is_pro?: boolean;
          pro_expires_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      testimonials: {
        Row: {
          id: string;
          workspace_id: string;
          rating: number;
          customer_name: string;
          customer_role: string | null;
          company: string | null;
          content: string;
          avatar_path: string | null;
          status: TestimonialStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          rating: number;
          customer_name: string;
          customer_role?: string | null;
          company?: string | null;
          content: string;
          avatar_path?: string | null;
          status?: TestimonialStatus;
          created_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          rating?: number;
          customer_name?: string;
          customer_role?: string | null;
          company?: string | null;
          content?: string;
          avatar_path?: string | null;
          status?: TestimonialStatus;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_public_workspace_by_slug: {
        Args: { requested_slug: string };
        Returns: { id: string; name: string; slug: string }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
  __InternalSupabase: { PostgrestVersion: "12" };
}

export type Workspace = Database["public"]["Tables"]["workspaces"]["Row"];
export type Testimonial = Database["public"]["Tables"]["testimonials"]["Row"];
