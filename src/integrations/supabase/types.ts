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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      bookings: {
        Row: {
          adults: number
          booking_code: string
          booking_type: string
          children: number | null
          created_at: string | null
          destination_city_id: string
          discount_amount: number | null
          end_date: string
          final_total: number
          id: string
          nights: number
          offer_code: string | null
          offer_discount_amount: number | null
          offer_points_spent: number | null
          passenger_total: number
          points_earned: number | null
          selected_bus_id: string | null
          selected_flight_id: string | null
          selected_package_id: string | null
          selected_transport: string | null
          start_date: string
          status: string | null
          subtotal: number
          tier_at_booking: string | null
          user_id: string
        }
        Insert: {
          adults: number
          booking_code: string
          booking_type: string
          children?: number | null
          created_at?: string | null
          destination_city_id: string
          discount_amount?: number | null
          end_date: string
          final_total: number
          id?: string
          nights: number
          offer_code?: string | null
          offer_discount_amount?: number | null
          offer_points_spent?: number | null
          passenger_total: number
          points_earned?: number | null
          selected_bus_id?: string | null
          selected_flight_id?: string | null
          selected_package_id?: string | null
          selected_transport?: string | null
          start_date: string
          status?: string | null
          subtotal: number
          tier_at_booking?: string | null
          user_id: string
        }
        Update: {
          adults?: number
          booking_code?: string
          booking_type?: string
          children?: number | null
          created_at?: string | null
          destination_city_id?: string
          discount_amount?: number | null
          end_date?: string
          final_total?: number
          id?: string
          nights?: number
          offer_code?: string | null
          offer_discount_amount?: number | null
          offer_points_spent?: number | null
          passenger_total?: number
          points_earned?: number | null
          selected_bus_id?: string | null
          selected_flight_id?: string | null
          selected_package_id?: string | null
          selected_transport?: string | null
          start_date?: string
          status?: string | null
          subtotal?: number
          tier_at_booking?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_destination_city_id_fkey"
            columns: ["destination_city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_selected_bus_id_fkey"
            columns: ["selected_bus_id"]
            isOneToOne: false
            referencedRelation: "buses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_selected_flight_id_fkey"
            columns: ["selected_flight_id"]
            isOneToOne: false
            referencedRelation: "flights"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_selected_package_id_fkey"
            columns: ["selected_package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      buses: {
        Row: {
          arrive_time: string
          bus_code: string
          bus_logo_url: string
          city_id: string
          country_id: string
          created_at: string | null
          depart_time: string
          from_city: string
          id: string
          image_url: string
          operator: string
          price_per_adult: number
          price_per_child: number
          seats_available: number
          to_city: string
        }
        Insert: {
          arrive_time: string
          bus_code: string
          bus_logo_url?: string
          city_id: string
          country_id: string
          created_at?: string | null
          depart_time: string
          from_city: string
          id?: string
          image_url?: string
          operator?: string
          price_per_adult: number
          price_per_child: number
          seats_available: number
          to_city: string
        }
        Update: {
          arrive_time?: string
          bus_code?: string
          bus_logo_url?: string
          city_id?: string
          country_id?: string
          created_at?: string | null
          depart_time?: string
          from_city?: string
          id?: string
          image_url?: string
          operator?: string
          price_per_adult?: number
          price_per_child?: number
          seats_available?: number
          to_city?: string
        }
        Relationships: [
          {
            foreignKeyName: "buses_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buses_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      cancellation_requests: {
        Row: {
          admin_note: string | null
          booking_id: string
          cancellation_fee: number
          id: string
          refund_amount: number
          request_reason: string
          requested_at: string | null
          status: string
          user_id: string
        }
        Insert: {
          admin_note?: string | null
          booking_id: string
          cancellation_fee?: number
          id?: string
          refund_amount: number
          request_reason: string
          requested_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          admin_note?: string | null
          booking_id?: string
          cancellation_fee?: number
          id?: string
          refund_amount?: number
          request_reason?: string
          requested_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cancellation_requests_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cancellation_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cities: {
        Row: {
          city_image_url: string | null
          country_id: string
          id: string
          name: string
        }
        Insert: {
          city_image_url?: string | null
          country_id: string
          id?: string
          name: string
        }
        Update: {
          city_image_url?: string | null
          country_id?: string
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "cities_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      countries: {
        Row: {
          country_image_url: string | null
          id: string
          name: string
        }
        Insert: {
          country_image_url?: string | null
          id?: string
          name: string
        }
        Update: {
          country_image_url?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      flights: {
        Row: {
          airline: string
          airline_logo_url: string
          arrive_time: string
          baggage_kg: number
          city_id: string | null
          country_id: string
          created_at: string | null
          depart_time: string
          flight_code: string
          from_city: string
          id: string
          image_url: string
          price_per_adult: number
          price_per_child: number
          seats_available: number
          to_city: string
          type: string
        }
        Insert: {
          airline?: string
          airline_logo_url?: string
          arrive_time: string
          baggage_kg?: number
          city_id?: string | null
          country_id: string
          created_at?: string | null
          depart_time: string
          flight_code: string
          from_city: string
          id?: string
          image_url?: string
          price_per_adult: number
          price_per_child: number
          seats_available: number
          to_city: string
          type: string
        }
        Update: {
          airline?: string
          airline_logo_url?: string
          arrive_time?: string
          baggage_kg?: number
          city_id?: string | null
          country_id?: string
          created_at?: string | null
          depart_time?: string
          flight_code?: string
          from_city?: string
          id?: string
          image_url?: string
          price_per_adult?: number
          price_per_child?: number
          seats_available?: number
          to_city?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "flights_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flights_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      hotels: {
        Row: {
          amenities: string[]
          available_rooms: number
          city_id: string
          created_at: string | null
          id: string
          image_url: string
          max_guests: number
          name: string
          price_per_night: number
          star_rating: number
        }
        Insert: {
          amenities?: string[]
          available_rooms?: number
          city_id: string
          created_at?: string | null
          id?: string
          image_url: string
          max_guests: number
          name: string
          price_per_night: number
          star_rating: number
        }
        Update: {
          amenities?: string[]
          available_rooms?: number
          city_id?: string
          created_at?: string | null
          id?: string
          image_url?: string
          max_guests?: number
          name?: string
          price_per_night?: number
          star_rating?: number
        }
        Relationships: [
          {
            foreignKeyName: "hotels_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      membership: {
        Row: {
          points: number | null
          tier: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          points?: number | null
          tier?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          points?: number | null
          tier?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      packages: {
        Row: {
          base_package_fee: number | null
          default_bus_id: string | null
          default_flight_id: string | null
          default_transport_type: string
          description: string | null
          destination_city_id: string
          highlights: string
          hotel_price_per_night: number | null
          id: string
          included_hotel_id: string | null
          included_place_names: string[]
          includes_hotel: boolean | null
          includes_meals: boolean | null
          includes_round_trip: boolean | null
          includes_transportation: boolean | null
          meals_price_adult_per_day: number | null
          meals_price_child_per_day: number | null
          min_budget: number | null
          package_duration_nights: number
          package_type: string
          recommended_adults: number | null
          recommended_children: number | null
          title: string
          transport_allowed: string | null
          transportation_base: number | null
        }
        Insert: {
          base_package_fee?: number | null
          default_bus_id?: string | null
          default_flight_id?: string | null
          default_transport_type?: string
          description?: string | null
          destination_city_id: string
          highlights?: string
          hotel_price_per_night?: number | null
          id?: string
          included_hotel_id?: string | null
          included_place_names?: string[]
          includes_hotel?: boolean | null
          includes_meals?: boolean | null
          includes_round_trip?: boolean | null
          includes_transportation?: boolean | null
          meals_price_adult_per_day?: number | null
          meals_price_child_per_day?: number | null
          min_budget?: number | null
          package_duration_nights?: number
          package_type: string
          recommended_adults?: number | null
          recommended_children?: number | null
          title: string
          transport_allowed?: string | null
          transportation_base?: number | null
        }
        Update: {
          base_package_fee?: number | null
          default_bus_id?: string | null
          default_flight_id?: string | null
          default_transport_type?: string
          description?: string | null
          destination_city_id?: string
          highlights?: string
          hotel_price_per_night?: number | null
          id?: string
          included_hotel_id?: string | null
          included_place_names?: string[]
          includes_hotel?: boolean | null
          includes_meals?: boolean | null
          includes_round_trip?: boolean | null
          includes_transportation?: boolean | null
          meals_price_adult_per_day?: number | null
          meals_price_child_per_day?: number | null
          min_budget?: number | null
          package_duration_nights?: number
          package_type?: string
          recommended_adults?: number | null
          recommended_children?: number | null
          title?: string
          transport_allowed?: string | null
          transportation_base?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "packages_destination_city_id_fkey"
            columns: ["destination_city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          role: string
        }
        Insert: {
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          role?: string
        }
        Update: {
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          role?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_admin: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
