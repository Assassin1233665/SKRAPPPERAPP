export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      lead_listings: {
        Row: {
          country: string | null
          created_at: string
          description: string
          download_link: string
          featured: boolean
          id: string
          industry: string | null
          lead_count: number
          name: string
          price: number
          redirect_url: string | null
          sample_link: string | null
          tags: string[]
          updated_at: string
          verification_status: string
        }
        Insert: {
          country?: string | null
          created_at?: string
          description: string
          download_link: string
          featured?: boolean
          id?: string
          industry?: string | null
          lead_count: number
          name: string
          price: number
          redirect_url?: string | null
          sample_link?: string | null
          tags?: string[]
          updated_at?: string
          verification_status: string
        }
        Update: {
          country?: string | null
          created_at?: string
          description?: string
          download_link?: string
          featured?: boolean
          id?: string
          industry?: string | null
          lead_count?: number
          name?: string
          price?: number
          redirect_url?: string | null
          sample_link?: string | null
          tags?: string[]
          updated_at?: string
          verification_status?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          amount_paid: number | null
          completed_at: string | null
          created_at: string
          gumroad_link: string
          id: string
          notes: string | null
          package_size: number
          payment_confirmed: boolean
          sample_link: string | null
          service_type: string
          spreadsheet_link: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount_paid?: number | null
          completed_at?: string | null
          created_at?: string
          gumroad_link: string
          id?: string
          notes?: string | null
          package_size: number
          payment_confirmed?: boolean
          sample_link?: string | null
          service_type: string
          spreadsheet_link?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_paid?: number | null
          completed_at?: string | null
          created_at?: string
          gumroad_link?: string
          id?: string
          notes?: string | null
          package_size?: number
          payment_confirmed?: boolean
          sample_link?: string | null
          service_type?: string
          spreadsheet_link?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          credits: number
          credits_expiry: string | null
          id: string
          subscription_active: boolean
          subscription_end: string | null
          subscription_start: string | null
          terms_accepted: boolean
          terms_accepted_date: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          credits?: number
          credits_expiry?: string | null
          id: string
          subscription_active?: boolean
          subscription_end?: string | null
          subscription_start?: string | null
          terms_accepted?: boolean
          terms_accepted_date?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          credits?: number
          credits_expiry?: string | null
          id?: string
          subscription_active?: boolean
          subscription_end?: string | null
          subscription_start?: string | null
          terms_accepted?: boolean
          terms_accepted_date?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      subscription_history: {
        Row: {
          activated_at: string
          created_at: string
          expires_at: string
          id: string
          plan_id: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          activated_at?: string
          created_at?: string
          expires_at: string
          id?: string
          plan_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          activated_at?: string
          created_at?: string
          expires_at?: string
          id?: string
          plan_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_history_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          created_at: string
          description: string
          display_order: number | null
          featured: boolean | null
          features: string[] | null
          gumroad_link: string
          id: string
          is_custom: boolean | null
          lead_credits: number
          name: string
          price: number
          updated_at: string
          validity_days: number
        }
        Insert: {
          created_at?: string
          description: string
          display_order?: number | null
          featured?: boolean | null
          features?: string[] | null
          gumroad_link: string
          id?: string
          is_custom?: boolean | null
          lead_credits: number
          name: string
          price: number
          updated_at?: string
          validity_days?: number
        }
        Update: {
          created_at?: string
          description?: string
          display_order?: number | null
          featured?: boolean | null
          features?: string[] | null
          gumroad_link?: string
          id?: string
          is_custom?: boolean | null
          lead_credits?: number
          name?: string
          price?: number
          updated_at?: string
          validity_days?: number
        }
        Relationships: []
      }
      tutorials: {
        Row: {
          category: string
          created_at: string
          description: string
          id: string
          order: number
          title: string
          updated_at: string
          youtube_embed_url: string
        }
        Insert: {
          category: string
          created_at?: string
          description: string
          id?: string
          order?: number
          title: string
          updated_at?: string
          youtube_embed_url: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          order?: number
          title?: string
          updated_at?: string
          youtube_embed_url?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      activate_user_subscription: {
        Args: { p_user_id: string; p_plan_id: string }
        Returns: boolean
      }
      check_credits_expiry: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      deactivate_user_subscription: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      deduct_credits: {
        Args: { p_user_id: string; p_credit_amount: number }
        Returns: boolean
      }
      extend_subscription: {
        Args: { p_user_id: string; p_months_to_add?: number }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
