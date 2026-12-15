export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admissions: {
        Row: {
          address: string
          birth_date: string | null
          created_at: string
          deleted_at: string | null
          documents: NonNullable<Json>
          guardian_name: string
          id: string
          notes: string | null
          phone: string
          previous_school: string | null
          program: string
          reference: string
          residential_experience: boolean | null
          status: string
          student_name: string
          student_name_en: string | null
        }
        ComputedFields: never
        Insert: {
          address: string
          birth_date?: string | null
          created_at?: string
          deleted_at?: string | null
          documents?: NonNullable<Json>
          guardian_name: string
          id?: string
          notes?: string | null
          phone: string
          previous_school?: string | null
          program: string
          reference?: string
          residential_experience?: boolean | null
          status?: string
          student_name: string
          student_name_en?: string | null
        }
        Update: {
          address?: string
          birth_date?: string | null
          created_at?: string
          deleted_at?: string | null
          documents?: NonNullable<Json>
          guardian_name?: string
          id?: string
          notes?: string | null
          phone?: string
          previous_school?: string | null
          program?: string
          reference?: string
          residential_experience?: boolean | null
          status?: string
          student_name?: string
          student_name_en?: string | null
        }
        Relationships: []
      }
      books: {
        Row: {
          active: boolean
          author: string | null
          cover_url: string | null
          created_at: string
          description: string
          details: string | null
          id: string
          pages: number | null
          price: number
          slug: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          author?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string
          details?: string | null
          id?: string
          pages?: number | null
          price: number
          slug?: string | null
          title: string
        }
        Update: {
          active?: boolean
          author?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string
          details?: string | null
          id?: string
          pages?: number | null
          price?: number
          slug?: string | null
          title?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string | null
          id: string
          message: string
          name: string
          phone: string
          status: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          message: string
          name: string
          phone: string
          status?: string
          subject?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          message?: string
          name?: string
          phone?: string
          status?: string
          subject?: string
        }
        Relationships: []
      }
      institution_content: {
        Row: {
          body: string
          category: string | null
          created_at: string
          detail: string | null
          id: string
          image_url: string | null
          kind: string
          published: boolean
          slug: string | null
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          category?: string | null
          created_at?: string
          detail?: string | null
          id?: string
          image_url?: string | null
          kind: string
          published?: boolean
          slug?: string | null
          sort_order?: number
          title: string
        }
        Update: {
          body?: string
          category?: string | null
          created_at?: string
          detail?: string | null
          id?: string
          image_url?: string | null
          kind?: string
          published?: boolean
          slug?: string | null
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      notices: {
        Row: {
          body: string
          category: string
          file_url: string | null
          id: string
          published_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          category?: string
          file_url?: string | null
          id?: string
          published_at?: string
          title: string
        }
        Update: {
          body?: string
          category?: string
          file_url?: string | null
          id?: string
          published_at?: string
          title?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          address: string
          approved_at: string | null
          courier_name: string | null
          created_at: string
          customer_name: string
          delivery_note: string | null
          history: NonNullable<Json>
          id: string
          items: NonNullable<Json>
          paid_amount: number
          payment_method: string
          payment_reference: string | null
          payment_status: string
          phone: string
          reference: string
          status: string
          total: number
          tracking_number: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address: string
          approved_at?: string | null
          courier_name?: string | null
          created_at?: string
          customer_name: string
          delivery_note?: string | null
          history?: NonNullable<Json>
          id?: string
          items: NonNullable<Json>
          paid_amount?: number
          payment_method?: string
          payment_reference?: string | null
          payment_status?: string
          phone: string
          reference?: string
          status?: string
          total: number
          tracking_number?: string | null
          updated_at?: string
        }
        Update: {
          address?: string
          approved_at?: string | null
          courier_name?: string | null
          created_at?: string
          customer_name?: string
          delivery_note?: string | null
          history?: NonNullable<Json>
          id?: string
          items?: NonNullable<Json>
          paid_amount?: number
          payment_method?: string
          payment_reference?: string | null
          payment_status?: string
          phone?: string
          reference?: string
          status?: string
          total?: number
          tracking_number?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      payment_attempts: {
        Row: {
          amount: number
          created_at: string
          gateway: string
          id: string
          mode: string
          order_reference: string
          provider_reference: string | null
          status: string
          transaction_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          gateway: string
          id?: string
          mode: string
          order_reference: string
          provider_reference?: string | null
          status?: string
          transaction_id: string
          verified_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          gateway?: string
          id?: string
          mode?: string
          order_reference?: string
          provider_reference?: string | null
          status?: string
          transaction_id?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_attempts_order_reference_fkey"
            columns: ["order_reference"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["reference"]
          },
        ]
      }
      payment_gateways: {
        Row: {
          account_number: string
          enabled: boolean
          id: string
          merchant_id: string
          mode: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_number?: string
          enabled?: boolean
          id: string
          merchant_id?: string
          mode?: string
          updated_at?: string
        }
        Update: {
          account_number?: string
          enabled?: boolean
          id?: string
          merchant_id?: string
          mode?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      confirm_gateway_payment: {
        Args: {
          _amount: number
          _provider_reference: string
          _transaction_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      public_track_admission: {
        Args: { _phone: string; _reference: string }
        Returns: Json
      }
      public_track_order: {
        Args: { _phone: string; _reference: string }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
