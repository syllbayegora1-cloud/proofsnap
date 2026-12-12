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
          welcome_message: string | null;
          brand_color: string;
          logo_url: string | null;
          is_pro: boolean;
          pro_expires_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          slug: string;
          welcome_message?: string | null;
          brand_color?: string;
          logo_url?: string | null;
          is_pro?: boolean;
          pro_expires_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          slug?: string;
          welcome_message?: string | null;
          brand_color?: string;
          logo_url?: string | null;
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
        Returns: {
          id: string;
          name: string;
          slug: string;
          welcome_message: string | null;
          brand_color: string;
          logo_url: string | null;
          is_pro: boolean;
          testimonial_count: number;
        }[];
      };
      get_public_wall_by_slug: {
        Args: { requested_slug: string };
        Returns: {
          id: string;
          name: string;
          slug: string;
          logo_url: string | null;
          brand_color: string;
          is_pro: boolean;
          testimonials: PublicWallTestimonial[];
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
  __InternalSupabase: { PostgrestVersion: "12" };
}

export type Workspace = Database["public"]["Tables"]["workspaces"]["Row"];
export type Testimonial = Database["public"]["Tables"]["testimonials"]["Row"];
export type PublicWorkspace =
  Database["public"]["Functions"]["get_public_workspace_by_slug"]["Returns"][number];
export type PublicWall = Database["public"]["Functions"]["get_public_wall_by_slug"]["Returns"][number];

export interface PublicWallTestimonial {
  id: string;
  rating: number;
  customer_name: string;
  customer_role: string | null;
  company: string | null;
  content: string;
  avatar_path: string | null;
  created_at: string;
}
