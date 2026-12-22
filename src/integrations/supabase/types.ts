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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      asset_buildings: {
        Row: {
          company_id: string
          created_at: string
          created_by: string | null
          id: string
          name: string
          sort_order: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          sort_order?: number | null
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          sort_order?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_buildings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_maintenance_info: {
        Row: {
          asset_id: string
          company_id: string
          created_at: string
          id: string
          intervals: NonNullable<Json>
          parts: NonNullable<Json>
          sources: NonNullable<Json>
          summary: string | null
        }
        ComputedFields: never
        Insert: {
          asset_id: string
          company_id?: string
          created_at?: string
          id?: string
          intervals?: NonNullable<Json>
          parts?: NonNullable<Json>
          sources?: NonNullable<Json>
          summary?: string | null
        }
        Update: {
          asset_id?: string
          company_id?: string
          created_at?: string
          id?: string
          intervals?: NonNullable<Json>
          parts?: NonNullable<Json>
          sources?: NonNullable<Json>
          summary?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "asset_maintenance_info_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_maintenance_info_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_photos: {
        Row: {
          asset_id: string
          caption: string | null
          company_id: string
          created_at: string
          id: string
          kind: string
          storage_path: string
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          asset_id: string
          caption?: string | null
          company_id?: string
          created_at?: string
          id?: string
          kind?: string
          storage_path: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          asset_id?: string
          caption?: string | null
          company_id?: string
          created_at?: string
          id?: string
          kind?: string
          storage_path?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "asset_photos_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_photos_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      assets: {
        Row: {
          building: string | null
          category: string | null
          class: string | null
          commission_date: string | null
          company_id: string
          created_at: string
          criticality: string
          enclosure: string | null
          frame: string | null
          hertz: string | null
          hp: string | null
          id: string
          limble_asset_id: number | null
          location_name: string | null
          make: string | null
          manuals: string | null
          manufacturer: string | null
          manufacturer_url: string | null
          model: string | null
          name: string
          notes: string | null
          parent_limble_id: number | null
          phase: string | null
          rpm: string | null
          serial_number: string | null
          status: string
          supplier: string | null
          tag_number: string | null
          type: string | null
          updated_at: string
          volts: string | null
        }
        ComputedFields: never
        Insert: {
          building?: string | null
          category?: string | null
          class?: string | null
          commission_date?: string | null
          company_id?: string
          created_at?: string
          criticality?: string
          enclosure?: string | null
          frame?: string | null
          hertz?: string | null
          hp?: string | null
          id?: string
          limble_asset_id?: number | null
          location_name?: string | null
          make?: string | null
          manuals?: string | null
          manufacturer?: string | null
          manufacturer_url?: string | null
          model?: string | null
          name: string
          notes?: string | null
          parent_limble_id?: number | null
          phase?: string | null
          rpm?: string | null
          serial_number?: string | null
          status?: string
          supplier?: string | null
          tag_number?: string | null
          type?: string | null
          updated_at?: string
          volts?: string | null
        }
        Update: {
          building?: string | null
          category?: string | null
          class?: string | null
          commission_date?: string | null
          company_id?: string
          created_at?: string
          criticality?: string
          enclosure?: string | null
          frame?: string | null
          hertz?: string | null
          hp?: string | null
          id?: string
          limble_asset_id?: number | null
          location_name?: string | null
          make?: string | null
          manuals?: string | null
          manufacturer?: string | null
          manufacturer_url?: string | null
          model?: string | null
          name?: string
          notes?: string | null
          parent_limble_id?: number | null
          phase?: string | null
          rpm?: string | null
          serial_number?: string | null
          status?: string
          supplier?: string | null
          tag_number?: string | null
          type?: string | null
          updated_at?: string
          volts?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assets_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          at: string
          changes: NonNullable<Json>
          company_id: string | null
          id: number
          row_id: string | null
          subject_user_id: string | null
          table_name: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          at?: string
          changes?: NonNullable<Json>
          company_id?: string | null
          id?: never
          row_id?: string | null
          subject_user_id?: string | null
          table_name: string
          user_id?: string | null
        }
        Update: {
          action?: string
          at?: string
          changes?: NonNullable<Json>
          company_id?: string | null
          id?: never
          row_id?: string | null
          subject_user_id?: string | null
          table_name?: string
          user_id?: string | null
        }
        Relationships: []
      }
      companies: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      company_members: {
        Row: {
          company_id: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          company_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_members_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      deletion_requests: {
        Row: {
          company_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          entity_id: string
          entity_label: string
          entity_type: string
          id: string
          reason: string | null
          requested_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          entity_id: string
          entity_label: string
          entity_type: string
          id?: string
          reason?: string | null
          requested_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          entity_id?: string
          entity_label?: string
          entity_type?: string
          id?: string
          reason?: string | null
          requested_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "deletion_requests_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      manuals: {
        Row: {
          added_by: string | null
          asset_id: string | null
          company_id: string
          created_at: string
          file_url: string
          id: string
          kind: string
          manufacturer: string | null
          notes: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          added_by?: string | null
          asset_id?: string | null
          company_id?: string
          created_at?: string
          file_url: string
          id?: string
          kind?: string
          manufacturer?: string | null
          notes?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          added_by?: string | null
          asset_id?: string | null
          company_id?: string
          created_at?: string
          file_url?: string
          id?: string
          kind?: string
          manufacturer?: string | null
          notes?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "manuals_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manuals_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          kind: string
          link: string | null
          read_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          kind?: string
          link?: string | null
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          kind?: string
          link?: string | null
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      part_assets: {
        Row: {
          asset_id: string
          company_id: string
          created_at: string
          id: string
          note: string | null
          part_id: string
        }
        ComputedFields: never
        Insert: {
          asset_id: string
          company_id?: string
          created_at?: string
          id?: string
          note?: string | null
          part_id: string
        }
        Update: {
          asset_id?: string
          company_id?: string
          created_at?: string
          id?: string
          note?: string | null
          part_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "part_assets_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "part_assets_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "part_assets_part_id_fkey"
            columns: ["part_id"]
            isOneToOne: false
            referencedRelation: "parts"
            referencedColumns: ["id"]
          },
        ]
      }
      part_request_bids: {
        Row: {
          amount: number | null
          company_id: string
          contact: string | null
          created_at: string
          created_by: string | null
          id: string
          is_winner: boolean
          lead_time_days: number | null
          note: string | null
          request_id: string
          updated_at: string
          vendor: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          company_id?: string
          contact?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_winner?: boolean
          lead_time_days?: number | null
          note?: string | null
          request_id: string
          updated_at?: string
          vendor: string
        }
        Update: {
          amount?: number | null
          company_id?: string
          contact?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_winner?: boolean
          lead_time_days?: number | null
          note?: string | null
          request_id?: string
          updated_at?: string
          vendor?: string
        }
        Relationships: [
          {
            foreignKeyName: "part_request_bids_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "part_request_bids_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "part_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      part_requests: {
        Row: {
          asset_id: string | null
          awarded_cost: number | null
          awarded_vendor: string | null
          company_id: string
          created_at: string
          decision_note: string | null
          expected_date: string | null
          handled_at: string | null
          handled_by: string | null
          id: string
          lead_time_days: number | null
          needed_by: string | null
          note: string | null
          ordered_at: string | null
          part_id: string | null
          part_lines: string
          photo_paths: string[]
          po_number: string | null
          priority: string
          quoted_cost: number | null
          received_at: string | null
          requested_by: string | null
          route_to: string
          sent_to: string | null
          status: string
          title: string
          updated_at: string
          vendor: string | null
          work_order_id: string | null
        }
        ComputedFields: never
        Insert: {
          asset_id?: string | null
          awarded_cost?: number | null
          awarded_vendor?: string | null
          company_id?: string
          created_at?: string
          decision_note?: string | null
          expected_date?: string | null
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          lead_time_days?: number | null
          needed_by?: string | null
          note?: string | null
          ordered_at?: string | null
          part_id?: string | null
          part_lines: string
          photo_paths?: string[]
          po_number?: string | null
          priority?: string
          quoted_cost?: number | null
          received_at?: string | null
          requested_by?: string | null
          route_to?: string
          sent_to?: string | null
          status?: string
          title: string
          updated_at?: string
          vendor?: string | null
          work_order_id?: string | null
        }
        Update: {
          asset_id?: string | null
          awarded_cost?: number | null
          awarded_vendor?: string | null
          company_id?: string
          created_at?: string
          decision_note?: string | null
          expected_date?: string | null
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          lead_time_days?: number | null
          needed_by?: string | null
          note?: string | null
          ordered_at?: string | null
          part_id?: string | null
          part_lines?: string
          photo_paths?: string[]
          po_number?: string | null
          priority?: string
          quoted_cost?: number | null
          received_at?: string | null
          requested_by?: string | null
          route_to?: string
          sent_to?: string | null
          status?: string
          title?: string
          updated_at?: string
          vendor?: string | null
          work_order_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "part_requests_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "part_requests_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "part_requests_part_id_fkey"
            columns: ["part_id"]
            isOneToOne: false
            referencedRelation: "parts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "part_requests_work_order_id_fkey"
            columns: ["work_order_id"]
            isOneToOne: false
            referencedRelation: "work_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      part_transactions: {
        Row: {
          asset_id: string | null
          company_id: string
          created_at: string
          id: string
          kind: string
          note: string | null
          part_id: string
          performed_by: string | null
          qty: number
          work_order_id: string | null
        }
        ComputedFields: never
        Insert: {
          asset_id?: string | null
          company_id?: string
          created_at?: string
          id?: string
          kind?: string
          note?: string | null
          part_id: string
          performed_by?: string | null
          qty: number
          work_order_id?: string | null
        }
        Update: {
          asset_id?: string | null
          company_id?: string
          created_at?: string
          id?: string
          kind?: string
          note?: string | null
          part_id?: string
          performed_by?: string | null
          qty?: number
          work_order_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "part_transactions_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "part_transactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "part_transactions_part_id_fkey"
            columns: ["part_id"]
            isOneToOne: false
            referencedRelation: "parts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "part_transactions_work_order_id_fkey"
            columns: ["work_order_id"]
            isOneToOne: false
            referencedRelation: "work_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      parts: {
        Row: {
          bin: string | null
          company_id: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          location: string | null
          manufacturer: string | null
          min_qty: number
          name: string
          part_number: string | null
          qty_on_hand: number
          unit: string
          unit_cost: number | null
          updated_at: string
          where_to_buy: string | null
        }
        ComputedFields: never
        Insert: {
          bin?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          location?: string | null
          manufacturer?: string | null
          min_qty?: number
          name: string
          part_number?: string | null
          qty_on_hand?: number
          unit?: string
          unit_cost?: number | null
          updated_at?: string
          where_to_buy?: string | null
        }
        Update: {
          bin?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          location?: string | null
          manufacturer?: string | null
          min_qty?: number
          name?: string
          part_number?: string | null
          qty_on_hand?: number
          unit?: string
          unit_cost?: number | null
          updated_at?: string
          where_to_buy?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "parts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      parts_shelf_items: {
        Row: {
          company_id: string
          id: string
          name: string
          notes: string
          part_number: string
          position: string
          quantity: number
          shelf_id: string
          unit: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string
          id?: string
          name: string
          notes?: string
          part_number?: string
          position?: string
          quantity?: number
          shelf_id: string
          unit?: string
        }
        Update: {
          company_id?: string
          id?: string
          name?: string
          notes?: string
          part_number?: string
          position?: string
          quantity?: number
          shelf_id?: string
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "parts_shelf_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "parts_shelf_items_shelf_id_company_id_fkey"
            columns: ["shelf_id", "company_id"]
            isOneToOne: false
            referencedRelation: "parts_shelves"
            referencedColumns: ["id", "company_id"]
          },
        ]
      }
      parts_shelves: {
        Row: {
          area: string
          company_id: string
          id: string
          label: string
          location: string
          ordinal: number
        }
        ComputedFields: never
        Insert: {
          area: string
          company_id?: string
          id?: string
          label: string
          location?: string
          ordinal: number
        }
        Update: {
          area?: string
          company_id?: string
          id?: string
          label?: string
          location?: string
          ordinal?: number
        }
        Relationships: [
          {
            foreignKeyName: "parts_shelves_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      pm_completions: {
        Row: {
          asset_id: string | null
          client_id: string | null
          company_id: string
          completed_by: string | null
          completed_on: string
          created_at: string
          id: string
          labor_hours: number | null
          next_due: string
          notes: string | null
          parts_used: string | null
          pm_schedule_id: string
          work_order_id: string | null
        }
        ComputedFields: never
        Insert: {
          asset_id?: string | null
          client_id?: string | null
          company_id?: string
          completed_by?: string | null
          completed_on: string
          created_at?: string
          id?: string
          labor_hours?: number | null
          next_due: string
          notes?: string | null
          parts_used?: string | null
          pm_schedule_id: string
          work_order_id?: string | null
        }
        Update: {
          asset_id?: string | null
          client_id?: string | null
          company_id?: string
          completed_by?: string | null
          completed_on?: string
          created_at?: string
          id?: string
          labor_hours?: number | null
          next_due?: string
          notes?: string | null
          parts_used?: string | null
          pm_schedule_id?: string
          work_order_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pm_completions_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pm_completions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pm_completions_pm_schedule_id_fkey"
            columns: ["pm_schedule_id"]
            isOneToOne: false
            referencedRelation: "pm_schedules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pm_completions_work_order_id_fkey"
            columns: ["work_order_id"]
            isOneToOne: false
            referencedRelation: "work_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      pm_schedules: {
        Row: {
          active: boolean
          asset_id: string | null
          assigned_label: string | null
          assigned_to: string | null
          company_id: string
          created_at: string
          estimated_hours: number | null
          id: string
          interval_days: number
          last_completed: string | null
          limble_task_id: number | null
          next_due: string
          priority: string
          season_end_md: string | null
          season_start_md: string | null
          tasks: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          asset_id?: string | null
          assigned_label?: string | null
          assigned_to?: string | null
          company_id?: string
          created_at?: string
          estimated_hours?: number | null
          id?: string
          interval_days?: number
          last_completed?: string | null
          limble_task_id?: number | null
          next_due?: string
          priority?: string
          season_end_md?: string | null
          season_start_md?: string | null
          tasks?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          asset_id?: string | null
          assigned_label?: string | null
          assigned_to?: string | null
          company_id?: string
          created_at?: string
          estimated_hours?: number | null
          id?: string
          interval_days?: number
          last_completed?: string | null
          limble_task_id?: number | null
          next_due?: string
          priority?: string
          season_end_md?: string | null
          season_start_md?: string | null
          tasks?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pm_schedules_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pm_schedules_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          carrier: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          notify_email: boolean
          notify_sms: boolean
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          carrier?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          notify_email?: boolean
          notify_sms?: boolean
          phone?: string | null
        }
        Update: {
          carrier?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          notify_email?: boolean
          notify_sms?: boolean
          phone?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          last_used_at: string | null
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          last_used_at?: string | null
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          last_used_at?: string | null
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      team_directory: {
        Row: {
          full_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          full_name?: string | null
          id?: string
          updated_at?: string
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
      work_orders: {
        Row: {
          asset_id: string | null
          assigned_to: string | null
          company_id: string
          completed_at: string | null
          completion_notes: string | null
          created_at: string
          created_by: string | null
          description: string | null
          due_date: string | null
          id: string
          labor_hours: number | null
          parts_used: string | null
          pm_schedule_id: string | null
          priority: string
          status: string
          title: string
          updated_at: string
          wo_number: number
          wo_type: string
        }
        ComputedFields: never
        Insert: {
          asset_id?: string | null
          assigned_to?: string | null
          company_id?: string
          completed_at?: string | null
          completion_notes?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          labor_hours?: number | null
          parts_used?: string | null
          pm_schedule_id?: string | null
          priority?: string
          status?: string
          title: string
          updated_at?: string
          wo_number?: number
          wo_type?: string
        }
        Update: {
          asset_id?: string | null
          assigned_to?: string | null
          company_id?: string
          completed_at?: string | null
          completion_notes?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          labor_hours?: number | null
          parts_used?: string | null
          pm_schedule_id?: string | null
          priority?: string
          status?: string
          title?: string
          updated_at?: string
          wo_number?: number
          wo_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_orders_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_orders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_orders_pm_schedule_id_fkey"
            columns: ["pm_schedule_id"]
            isOneToOne: false
            referencedRelation: "pm_schedules"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_approve_deletions: { Args: { _user_id: string }; Returns: boolean }
      can_write_operational: { Args: { _user_id: string }; Returns: boolean }
      complete_pm: {
        Args: {
          _client_id?: string
          _completed_on: string
          _labor_hours?: number
          _next_due: string
          _notes?: string
          _parts_used?: string
          _pm_id: string
        }
        Returns: string
      }
      create_company: { Args: { _name: string }; Returns: string }
      decide_deletion_request: {
        Args: { _approve: boolean; _note?: string; _request_id: string }
        Returns: {
          company_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          entity_id: string
          entity_label: string
          entity_type: string
          id: string
          reason: string | null
          requested_by: string | null
          status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "deletion_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      generate_due_pm_work_orders: {
        Args: { _horizon_days?: number }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_company_member: { Args: { _company_id: string }; Returns: boolean }
      is_team_member: { Args: { _user_id: string }; Returns: boolean }
      my_default_company_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      set_asset_building_order: {
        Args: { building_names: string[] }
        Returns: undefined
      }
      shares_company_with: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "admin"
        | "technician"
        | "viewer"
        | "manager"
        | "supervisor"
        | "lead_operator"
        | "operator"
        | "electrician"
        | "maintenance"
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
      app_role: [
        "admin",
        "technician",
        "viewer",
        "manager",
        "supervisor",
        "lead_operator",
        "operator",
        "electrician",
        "maintenance",
      ],
    },
  },
} as const
