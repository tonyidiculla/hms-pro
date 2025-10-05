/**
 * Supabase Database Types
 * This file will be auto-generated using: npm run db:generate
 * Update SUPABASE_PROJECT_ID in package.json scripts before running
 */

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
      // Tables will be auto-generated from your Supabase schema
      users: {
        Row: {
          id: string
          platform_id: string
          email: string
          first_name: string
          last_name: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          platform_id: string
          email: string
          first_name: string
          last_name: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          platform_id?: string
          email?: string
          first_name?: string
          last_name?: string
          updated_at?: string
        }
      }
      // Add more tables as they are created in Supabase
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