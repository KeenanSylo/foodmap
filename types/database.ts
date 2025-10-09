export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      restaurants: {
        Row: {
          id: string
          name: string
          address: string
          lat: number
          lng: number
          place_provider: string
          place_id: string
          tags: string[]
          created_by: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          address: string
          lat: number
          lng: number
          place_provider: string
          place_id: string
          tags?: string[]
          created_by: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          address?: string
          lat?: number
          lng?: number
          place_provider?: string
          place_id?: string
          tags?: string[]
          created_by?: string
          created_at?: string
        }
      }
      media: {
        Row: {
          id: string
          user_id: string
          restaurant_id: string | null
          storage_path: string
          source_app: string
          type: 'video' | 'photo'
          ocr_text: string | null
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          restaurant_id?: string | null
          storage_path: string
          source_app: string
          type: 'video' | 'photo'
          ocr_text?: string | null
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          restaurant_id?: string | null
          storage_path?: string
          source_app?: string
          type?: 'video' | 'photo'
          ocr_text?: string | null
          status?: string
          created_at?: string
        }
      }
      place_cache: {
        Row: {
          id: string
          normalized_query: string
          name: string
          lat: number
          lng: number
          country: string
          city: string
          provider: string
          place_id: string
          created_at: string
        }
        Insert: {
          id?: string
          normalized_query: string
          name: string
          lat: number
          lng: number
          country: string
          city: string
          provider?: string
          place_id: string
          created_at?: string
        }
        Update: {
          id?: string
          normalized_query?: string
          name?: string
          lat?: number
          lng?: number
          country?: string
          city?: string
          provider?: string
          place_id?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
