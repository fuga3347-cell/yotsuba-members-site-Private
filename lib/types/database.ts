export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      admin_invitations: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          note: string | null
          revoked_at: string | null
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by: string
          note?: string | null
          revoked_at?: string | null
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          note?: string | null
          revoked_at?: string | null
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      dividend_records: {
        Row: {
          adjustment_reason:
            | Database["public"]["Enums"]["adjustment_reason"]
            | null
          amount: number
          created_at: string
          id: string
          is_adjustment: boolean
          note: string | null
          paid_at: string | null
          period_end: string
          period_start: string
          project_id: string
          scheduled_payment_date: string | null
          status: Database["public"]["Enums"]["dividend_status"]
          target_period_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          adjustment_reason?:
            | Database["public"]["Enums"]["adjustment_reason"]
            | null
          amount: number
          created_at?: string
          id?: string
          is_adjustment?: boolean
          note?: string | null
          paid_at?: string | null
          period_end: string
          period_start: string
          project_id: string
          scheduled_payment_date?: string | null
          status?: Database["public"]["Enums"]["dividend_status"]
          target_period_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          adjustment_reason?:
            | Database["public"]["Enums"]["adjustment_reason"]
            | null
          amount?: number
          created_at?: string
          id?: string
          is_adjustment?: boolean
          note?: string | null
          paid_at?: string | null
          period_end?: string
          period_start?: string
          project_id?: string
          scheduled_payment_date?: string | null
          status?: Database["public"]["Enums"]["dividend_status"]
          target_period_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dividend_records_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dividend_records_target_period_id_fkey"
            columns: ["target_period_id"]
            isOneToOne: false
            referencedRelation: "project_dividend_periods"
            referencedColumns: ["id"]
          },
        ]
      }
      event_applications: {
        Row: {
          created_at: string
          event_id: string
          id: string
          message: string | null
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          message?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          message?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_applications_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          application_deadline: string | null
          capacity: number | null
          created_at: string
          description: string
          event_date: string
          fee: number
          id: string
          is_published: boolean
          location: string | null
          title: string
          updated_at: string
        }
        Insert: {
          application_deadline?: string | null
          capacity?: number | null
          created_at?: string
          description: string
          event_date: string
          fee?: number
          id?: string
          is_published?: boolean
          location?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          application_deadline?: string | null
          capacity?: number | null
          created_at?: string
          description?: string
          event_date?: string
          fee?: number
          id?: string
          is_published?: boolean
          location?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      inquiries: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          status: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          status?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          status?: string
        }
        Relationships: []
      }
      notices: {
        Row: {
          body: string
          category: string
          created_at: string
          id: string
          is_published: boolean
          published_at: string | null
          title: string
          updated_at: string
        }
        Insert: {
          body: string
          category?: string
          created_at?: string
          id?: string
          is_published?: boolean
          published_at?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          category?: string
          created_at?: string
          id?: string
          is_published?: boolean
          published_at?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          category: Database["public"]["Enums"]["notification_category"]
          email_enabled: boolean
          push_enabled: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          category: Database["public"]["Enums"]["notification_category"]
          email_enabled?: boolean
          push_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: Database["public"]["Enums"]["notification_category"]
          email_enabled?: boolean
          push_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          category: Database["public"]["Enums"]["notification_category"]
          created_at: string
          id: string
          link_url: string | null
          push_sent_at: string | null
          read_at: string | null
          related_resource_id: string | null
          related_resource_type: string | null
          status: Database["public"]["Enums"]["notification_status"]
          title: string
          user_id: string
        }
        Insert: {
          body: string
          category: Database["public"]["Enums"]["notification_category"]
          created_at?: string
          id?: string
          link_url?: string | null
          push_sent_at?: string | null
          read_at?: string | null
          related_resource_id?: string | null
          related_resource_type?: string | null
          status?: Database["public"]["Enums"]["notification_status"]
          title: string
          user_id: string
        }
        Update: {
          body?: string
          category?: Database["public"]["Enums"]["notification_category"]
          created_at?: string
          id?: string
          link_url?: string | null
          push_sent_at?: string | null
          read_at?: string | null
          related_resource_id?: string | null
          related_resource_type?: string | null
          status?: Database["public"]["Enums"]["notification_status"]
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          birth_date: string | null
          created_at: string
          email: string
          id: string
          member_no: string | null
          member_number: string | null
          member_type: Database["public"]["Enums"]["member_type"]
          mfa_enrolled_at: string | null
          name: string
          phone: string | null
          referred_by_user_id: string | null
          role: Database["public"]["Enums"]["user_role"]
          status: Database["public"]["Enums"]["user_status"]
          updated_at: string
        }
        Insert: {
          birth_date?: string | null
          created_at?: string
          email: string
          id: string
          member_no?: string | null
          member_number?: string | null
          member_type?: Database["public"]["Enums"]["member_type"]
          mfa_enrolled_at?: string | null
          name: string
          phone?: string | null
          referred_by_user_id?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          status?: Database["public"]["Enums"]["user_status"]
          updated_at?: string
        }
        Update: {
          birth_date?: string | null
          created_at?: string
          email?: string
          id?: string
          member_no?: string | null
          member_number?: string | null
          member_type?: Database["public"]["Enums"]["member_type"]
          mfa_enrolled_at?: string | null
          name?: string
          phone?: string | null
          referred_by_user_id?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          status?: Database["public"]["Enums"]["user_status"]
          updated_at?: string
        }
        Relationships: []
      }
      project_dividend_periods: {
        Row: {
          calculated_at: string | null
          created_at: string
          id: string
          locked_at: string | null
          locked_by: string | null
          note: string | null
          period_end: string
          period_start: string
          project_id: string
          rounding_residual: number
          rounding_strategy: string
          source_file_path: string | null
          source_note: string | null
          status: string
          total_rate_pool: number | null
          unit_price: number | null
          updated_at: string
        }
        Insert: {
          calculated_at?: string | null
          created_at?: string
          id?: string
          locked_at?: string | null
          locked_by?: string | null
          note?: string | null
          period_end: string
          period_start: string
          project_id: string
          rounding_residual?: number
          rounding_strategy?: string
          source_file_path?: string | null
          source_note?: string | null
          status?: string
          total_rate_pool?: number | null
          unit_price?: number | null
          updated_at?: string
        }
        Update: {
          calculated_at?: string | null
          created_at?: string
          id?: string
          locked_at?: string | null
          locked_by?: string | null
          note?: string | null
          period_end?: string
          period_start?: string
          project_id?: string
          rounding_residual?: number
          rounding_strategy?: string
          source_file_path?: string | null
          source_note?: string | null
          status?: string
          total_rate_pool?: number | null
          unit_price?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_dividend_periods_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          code: string
          created_at: string
          description: string | null
          end_date: string | null
          id: string
          name: string
          start_date: string | null
          status: Database["public"]["Enums"]["project_status"]
          updated_at: string
        }
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          name: string
          start_date?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          name?: string
          start_date?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          updated_at?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth_key: string
          created_at: string
          device_label: string | null
          endpoint: string
          id: string
          is_active: boolean
          last_used_at: string | null
          p256dh_key: string
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          auth_key: string
          created_at?: string
          device_label?: string | null
          endpoint: string
          id?: string
          is_active?: boolean
          last_used_at?: string | null
          p256dh_key: string
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth_key?: string
          created_at?: string
          device_label?: string | null
          endpoint?: string
          id?: string
          is_active?: boolean
          last_used_at?: string | null
          p256dh_key?: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      resources: {
        Row: {
          created_at: string
          description: string | null
          file_path: string
          id: string
          is_published: boolean
          title: string
          updated_at: string
          visibility: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          file_path: string
          id?: string
          is_published?: boolean
          title: string
          updated_at?: string
          visibility?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          file_path?: string
          id?: string
          is_published?: boolean
          title?: string
          updated_at?: string
          visibility?: string
        }
        Relationships: []
      }
      right_completion_notices: {
        Row: {
          confirmed_at: string | null
          created_at: string
          file_path: string
          id: string
          issued_at: string
          right_id: string
          status: Database["public"]["Enums"]["notice_confirm_status"]
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          confirmed_at?: string | null
          created_at?: string
          file_path: string
          id?: string
          issued_at?: string
          right_id: string
          status?: Database["public"]["Enums"]["notice_confirm_status"]
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          confirmed_at?: string | null
          created_at?: string
          file_path?: string
          id?: string
          issued_at?: string
          right_id?: string
          status?: Database["public"]["Enums"]["notice_confirm_status"]
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "right_completion_notices_right_id_fkey"
            columns: ["right_id"]
            isOneToOne: false
            referencedRelation: "rights"
            referencedColumns: ["id"]
          },
        ]
      }
      rights: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      transfer_batch_items: {
        Row: {
          amount: number
          created_at: string
          dividend_record_id: string
          id: string
          transfer_batch_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          dividend_record_id: string
          id?: string
          transfer_batch_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          dividend_record_id?: string
          id?: string
          transfer_batch_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transfer_batch_items_dividend_record_id_fkey"
            columns: ["dividend_record_id"]
            isOneToOne: true
            referencedRelation: "dividend_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transfer_batch_items_transfer_batch_id_fkey"
            columns: ["transfer_batch_id"]
            isOneToOne: false
            referencedRelation: "transfer_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transfer_batch_items_transfer_batch_id_fkey"
            columns: ["transfer_batch_id"]
            isOneToOne: false
            referencedRelation: "v_user_next_transfer"
            referencedColumns: ["next_transfer_batch_id"]
          },
        ]
      }
      transfer_batches: {
        Row: {
          confirmation_status: Database["public"]["Enums"]["transfer_confirmation_status"]
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          id: string
          note: string | null
          pdf_file_path: string | null
          scheduled_transfer_date: string | null
          status: Database["public"]["Enums"]["transfer_status"]
          total_amount: number
          transfer_number: string
          transferred_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          confirmation_status?: Database["public"]["Enums"]["transfer_confirmation_status"]
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          id?: string
          note?: string | null
          pdf_file_path?: string | null
          scheduled_transfer_date?: string | null
          status?: Database["public"]["Enums"]["transfer_status"]
          total_amount?: number
          transfer_number: string
          transferred_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          confirmation_status?: Database["public"]["Enums"]["transfer_confirmation_status"]
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          id?: string
          note?: string | null
          pdf_file_path?: string | null
          scheduled_transfer_date?: string | null
          status?: Database["public"]["Enums"]["transfer_status"]
          total_amount?: number
          transfer_number?: string
          transferred_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_point_balances: {
        Row: {
          current_points: number
          total_earned_points: number
          total_used_points: number
          updated_at: string
          user_id: string
        }
        Insert: {
          current_points?: number
          total_earned_points?: number
          total_used_points?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          current_points?: number
          total_earned_points?: number
          total_used_points?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_project_shares: {
        Row: {
          created_at: string
          effective_from: string
          effective_to: string | null
          id: string
          max_occurrences: number | null
          note: string | null
          occurrences_used: number
          project_id: string
          share_type: Database["public"]["Enums"]["share_type"]
          share_value: number
          termination_condition: Json | null
          termination_type: Database["public"]["Enums"]["termination_type"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          effective_from: string
          effective_to?: string | null
          id?: string
          max_occurrences?: number | null
          note?: string | null
          occurrences_used?: number
          project_id: string
          share_type: Database["public"]["Enums"]["share_type"]
          share_value: number
          termination_condition?: Json | null
          termination_type?: Database["public"]["Enums"]["termination_type"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          effective_from?: string
          effective_to?: string | null
          id?: string
          max_occurrences?: number | null
          note?: string | null
          occurrences_used?: number
          project_id?: string
          share_type?: Database["public"]["Enums"]["share_type"]
          share_value?: number
          termination_condition?: Json | null
          termination_type?: Database["public"]["Enums"]["termination_type"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_project_shares_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_projects: {
        Row: {
          created_at: string
          id: string
          joined_at: string | null
          left_at: string | null
          note: string | null
          project_id: string
          status: Database["public"]["Enums"]["user_project_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          joined_at?: string | null
          left_at?: string | null
          note?: string | null
          project_id: string
          status?: Database["public"]["Enums"]["user_project_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          joined_at?: string | null
          left_at?: string | null
          note?: string | null
          project_id?: string
          status?: Database["public"]["Enums"]["user_project_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_projects_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_rights: {
        Row: {
          acquired_at: string | null
          completed_at: string | null
          created_at: string
          expires_at: string | null
          id: string
          note: string | null
          right_id: string
          status: Database["public"]["Enums"]["right_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          acquired_at?: string | null
          completed_at?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          note?: string | null
          right_id: string
          status?: Database["public"]["Enums"]["right_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          acquired_at?: string | null
          completed_at?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          note?: string | null
          right_id?: string
          status?: Database["public"]["Enums"]["right_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_rights_right_id_fkey"
            columns: ["right_id"]
            isOneToOne: false
            referencedRelation: "rights"
            referencedColumns: ["id"]
          },
        ]
      }
      yotsuba_point_transactions: {
        Row: {
          balance_after: number
          created_at: string
          description: string | null
          id: string
          occurred_at: string
          points: number
          title: string
          type: Database["public"]["Enums"]["point_transaction_type"]
          user_id: string
        }
        Insert: {
          balance_after: number
          created_at?: string
          description?: string | null
          id?: string
          occurred_at?: string
          points: number
          title: string
          type: Database["public"]["Enums"]["point_transaction_type"]
          user_id: string
        }
        Update: {
          balance_after?: number
          created_at?: string
          description?: string | null
          id?: string
          occurred_at?: string
          points?: number
          title?: string
          type?: Database["public"]["Enums"]["point_transaction_type"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      v_user_dividend_summary: {
        Row: {
          project_count: number | null
          total_paid_amount: number | null
          total_scheduled_amount: number | null
          total_unpaid_amount: number | null
          user_id: string | null
        }
        Relationships: []
      }
      v_user_next_transfer: {
        Row: {
          next_transfer_batch_id: string | null
          scheduled_transfer_date: string | null
          total_amount: number | null
          transfer_number: string | null
          user_id: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      accept_admin_invitation: {
        Args: { p_token: string }
        Returns: {
          birth_date: string | null
          created_at: string
          email: string
          id: string
          member_no: string | null
          member_number: string | null
          member_type: Database["public"]["Enums"]["member_type"]
          mfa_enrolled_at: string | null
          name: string
          phone: string | null
          referred_by_user_id: string | null
          role: Database["public"]["Enums"]["user_role"]
          status: Database["public"]["Enums"]["user_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      apply_point_transaction: {
        Args: {
          p_description?: string
          p_points: number
          p_title: string
          p_type: Database["public"]["Enums"]["point_transaction_type"]
          p_user_id: string
        }
        Returns: {
          balance_after: number
          created_at: string
          description: string | null
          id: string
          occurred_at: string
          points: number
          title: string
          type: Database["public"]["Enums"]["point_transaction_type"]
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "yotsuba_point_transactions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      apply_share_change: {
        Args: {
          p_allow_retroactive?: boolean
          p_effective_from: string
          p_max_occurrences?: number
          p_new_value: number
          p_note?: string
          p_project_id: string
          p_share_type: Database["public"]["Enums"]["share_type"]
          p_termination_condition?: Json
          p_termination_type?: Database["public"]["Enums"]["termination_type"]
          p_user_id: string
        }
        Returns: {
          created_at: string
          effective_from: string
          effective_to: string | null
          id: string
          max_occurrences: number | null
          note: string | null
          occurrences_used: number
          project_id: string
          share_type: Database["public"]["Enums"]["share_type"]
          share_value: number
          termination_condition: Json | null
          termination_type: Database["public"]["Enums"]["termination_type"]
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "user_project_shares"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      confirm_transfer_by_member: {
        Args: { p_batch_id: string }
        Returns: {
          confirmation_status: Database["public"]["Enums"]["transfer_confirmation_status"]
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          id: string
          note: string | null
          pdf_file_path: string | null
          scheduled_transfer_date: string | null
          status: Database["public"]["Enums"]["transfer_status"]
          total_amount: number
          transfer_number: string
          transferred_at: string | null
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "transfer_batches"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_admin_invitation: {
        Args: { p_email: string; p_note?: string }
        Returns: {
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          note: string | null
          revoked_at: string | null
          token: string
          used_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "admin_invitations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_transfer_batch: {
        Args: {
          p_dividend_ids: string[]
          p_note?: string
          p_scheduled_transfer_date?: string
          p_user_id: string
        }
        Returns: {
          confirmation_status: Database["public"]["Enums"]["transfer_confirmation_status"]
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          id: string
          note: string | null
          pdf_file_path: string | null
          scheduled_transfer_date: string | null
          status: Database["public"]["Enums"]["transfer_status"]
          total_amount: number
          transfer_number: string
          transferred_at: string | null
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "transfer_batches"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      demote_admin: {
        Args: { p_target_user_id: string }
        Returns: {
          birth_date: string | null
          created_at: string
          email: string
          id: string
          member_no: string | null
          member_number: string | null
          member_type: Database["public"]["Enums"]["member_type"]
          mfa_enrolled_at: string | null
          name: string
          phone: string | null
          referred_by_user_id: string | null
          role: Database["public"]["Enums"]["user_role"]
          status: Database["public"]["Enums"]["user_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      enqueue_notification: {
        Args: {
          p_body: string
          p_category: Database["public"]["Enums"]["notification_category"]
          p_link_url?: string
          p_resource_id?: string
          p_resource_type?: string
          p_title: string
          p_user_id: string
        }
        Returns: {
          body: string
          category: Database["public"]["Enums"]["notification_category"]
          created_at: string
          id: string
          link_url: string | null
          push_sent_at: string | null
          read_at: string | null
          related_resource_id: string | null
          related_resource_type: string | null
          status: Database["public"]["Enums"]["notification_status"]
          title: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "notifications"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ensure_monthly_periods: {
        Args: { p_month: number; p_year: number }
        Returns: {
          calculated_at: string | null
          created_at: string
          id: string
          locked_at: string | null
          locked_by: string | null
          note: string | null
          period_end: string
          period_start: string
          project_id: string
          rounding_residual: number
          rounding_strategy: string
          source_file_path: string | null
          source_note: string | null
          status: string
          total_rate_pool: number | null
          unit_price: number | null
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "project_dividend_periods"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      generate_dividend_records_for_period: {
        Args: { p_period_id: string }
        Returns: {
          adjustment_reason:
            | Database["public"]["Enums"]["adjustment_reason"]
            | null
          amount: number
          created_at: string
          id: string
          is_adjustment: boolean
          note: string | null
          paid_at: string | null
          period_end: string
          period_start: string
          project_id: string
          scheduled_payment_date: string | null
          status: Database["public"]["Enums"]["dividend_status"]
          target_period_id: string | null
          updated_at: string
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "dividend_records"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_active_share: {
        Args: { p_as_of: string; p_project_id: string; p_user_id: string }
        Returns: {
          created_at: string
          effective_from: string
          effective_to: string | null
          id: string
          max_occurrences: number | null
          note: string | null
          occurrences_used: number
          project_id: string
          share_type: Database["public"]["Enums"]["share_type"]
          share_value: number
          termination_condition: Json | null
          termination_type: Database["public"]["Enums"]["termination_type"]
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "user_project_shares"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      is_admin: { Args: never; Returns: boolean }
      is_admin_pending_mfa: { Args: never; Returns: boolean }
      is_approved_member: { Args: never; Returns: boolean }
      lock_dividend_period: {
        Args: { p_period_id: string }
        Returns: {
          calculated_at: string | null
          created_at: string
          id: string
          locked_at: string | null
          locked_by: string | null
          note: string | null
          period_end: string
          period_start: string
          project_id: string
          rounding_residual: number
          rounding_strategy: string
          source_file_path: string | null
          source_note: string | null
          status: string
          total_rate_pool: number | null
          unit_price: number | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "project_dividend_periods"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      mark_mfa_enrolled: {
        Args: never
        Returns: {
          birth_date: string | null
          created_at: string
          email: string
          id: string
          member_no: string | null
          member_number: string | null
          member_type: Database["public"]["Enums"]["member_type"]
          mfa_enrolled_at: string | null
          name: string
          phone: string | null
          referred_by_user_id: string | null
          role: Database["public"]["Enums"]["user_role"]
          status: Database["public"]["Enums"]["user_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      mark_notice_confirmed: {
        Args: { p_notice_id: string }
        Returns: {
          confirmed_at: string | null
          created_at: string
          file_path: string
          id: string
          issued_at: string
          right_id: string
          status: Database["public"]["Enums"]["notice_confirm_status"]
          title: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "right_completion_notices"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      mark_notification_as_read: {
        Args: { p_notification_id: string }
        Returns: {
          body: string
          category: Database["public"]["Enums"]["notification_category"]
          created_at: string
          id: string
          link_url: string | null
          push_sent_at: string | null
          read_at: string | null
          related_resource_id: string | null
          related_resource_type: string | null
          status: Database["public"]["Enums"]["notification_status"]
          title: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "notifications"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      mark_transfer_as_transferred: {
        Args: { p_batch_id: string; p_transferred_at?: string }
        Returns: {
          confirmation_status: Database["public"]["Enums"]["transfer_confirmation_status"]
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          id: string
          note: string | null
          pdf_file_path: string | null
          scheduled_transfer_date: string | null
          status: Database["public"]["Enums"]["transfer_status"]
          total_amount: number
          transfer_number: string
          transferred_at: string | null
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "transfer_batches"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      register_push_subscription: {
        Args: {
          p_auth_key: string
          p_device_label?: string
          p_endpoint: string
          p_p256dh_key: string
          p_user_agent?: string
        }
        Returns: {
          auth_key: string
          created_at: string
          device_label: string | null
          endpoint: string
          id: string
          is_active: boolean
          last_used_at: string | null
          p256dh_key: string
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "push_subscriptions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      revoke_admin_invitation: {
        Args: { p_invitation_id: string }
        Returns: {
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          note: string | null
          revoked_at: string | null
          token: string
          used_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "admin_invitations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      send_event_reminders: { Args: never; Returns: undefined }
      should_pay_amount_share: {
        Args: { p_period_end: string; p_share_id: string }
        Returns: boolean
      }
    }
    Enums: {
      adjustment_reason:
        | "correction"
        | "retroactive_contract"
        | "retroactive_join"
        | "manual"
      dividend_status: "pending" | "scheduled" | "paid" | "cancelled"
      member_type: "free" | "paid"
      notice_confirm_status:
        | "unconfirmed"
        | "confirmed"
        | "reissued"
        | "invalid"
      notification_category:
        | "transfer"
        | "certificate"
        | "point"
        | "notice"
        | "event"
      notification_status: "pending" | "sent" | "failed" | "read"
      point_transaction_type: "earn" | "use" | "adjust" | "expire"
      project_status: "draft" | "active" | "closed" | "suspended"
      right_status:
        | "not_acquired"
        | "applying"
        | "acquired"
        | "completed"
        | "suspended"
        | "expired"
      share_type: "rate" | "unit" | "amount"
      termination_type: "none" | "date" | "count" | "conditional"
      transfer_confirmation_status: "unconfirmed" | "confirmed"
      transfer_status: "scheduled" | "transferred" | "failed" | "cancelled"
      user_project_status: "active" | "paused" | "ended"
      user_role: "member" | "admin"
      user_status: "pending" | "approved" | "suspended" | "withdrawn"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      adjustment_reason: [
        "correction",
        "retroactive_contract",
        "retroactive_join",
        "manual",
      ],
      dividend_status: ["pending", "scheduled", "paid", "cancelled"],
      member_type: ["free", "paid"],
      notice_confirm_status: [
        "unconfirmed",
        "confirmed",
        "reissued",
        "invalid",
      ],
      notification_category: [
        "transfer",
        "certificate",
        "point",
        "notice",
        "event",
      ],
      notification_status: ["pending", "sent", "failed", "read"],
      point_transaction_type: ["earn", "use", "adjust", "expire"],
      project_status: ["draft", "active", "closed", "suspended"],
      right_status: [
        "not_acquired",
        "applying",
        "acquired",
        "completed",
        "suspended",
        "expired",
      ],
      share_type: ["rate", "unit", "amount"],
      termination_type: ["none", "date", "count", "conditional"],
      transfer_confirmation_status: ["unconfirmed", "confirmed"],
      transfer_status: ["scheduled", "transferred", "failed", "cancelled"],
      user_project_status: ["active", "paused", "ended"],
      user_role: ["member", "admin"],
      user_status: ["pending", "approved", "suspended", "withdrawn"],
    },
  },
} as const

