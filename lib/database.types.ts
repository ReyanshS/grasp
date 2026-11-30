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
    PostgrestVersion: "17.1"
  }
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
      blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      debate_feedback: {
        Row: {
          created_at: string
          roleplay_id: string
          tips: Json
          user_id: string
        }
        Insert: {
          created_at?: string
          roleplay_id: string
          tips?: Json
          user_id: string
        }
        Update: {
          created_at?: string
          roleplay_id?: string
          tips?: Json
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "debate_feedback_roleplay_id_fkey"
            columns: ["roleplay_id"]
            isOneToOne: false
            referencedRelation: "roleplays"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debate_feedback_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      debate_results: {
        Row: {
          analysis_a: string | null
          analysis_b: string | null
          created_at: string
          error: string | null
          roleplay_id: string
          scores: Json | null
          status: Database["public"]["Enums"]["debate_result_status"]
          updated_at: string
          winner: Database["public"]["Enums"]["debate_winner"] | null
        }
        Insert: {
          analysis_a?: string | null
          analysis_b?: string | null
          created_at?: string
          error?: string | null
          roleplay_id: string
          scores?: Json | null
          status?: Database["public"]["Enums"]["debate_result_status"]
          updated_at?: string
          winner?: Database["public"]["Enums"]["debate_winner"] | null
        }
        Update: {
          analysis_a?: string | null
          analysis_b?: string | null
          created_at?: string
          error?: string | null
          roleplay_id?: string
          scores?: Json | null
          status?: Database["public"]["Enums"]["debate_result_status"]
          updated_at?: string
          winner?: Database["public"]["Enums"]["debate_winner"] | null
        }
        Relationships: [
          {
            foreignKeyName: "debate_results_roleplay_id_fkey"
            columns: ["roleplay_id"]
            isOneToOne: true
            referencedRelation: "roleplays"
            referencedColumns: ["id"]
          },
        ]
      }
      friendships: {
        Row: {
          addressee_id: string
          created_at: string
          id: string
          requester_id: string
          status: Database["public"]["Enums"]["friendship_status"]
        }
        Insert: {
          addressee_id: string
          created_at?: string
          id?: string
          requester_id?: string
          status?: Database["public"]["Enums"]["friendship_status"]
        }
        Update: {
          addressee_id?: string
          created_at?: string
          id?: string
          requester_id?: string
          status?: Database["public"]["Enums"]["friendship_status"]
        }
        Relationships: [
          {
            foreignKeyName: "friendships_addressee_id_fkey"
            columns: ["addressee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "friendships_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          group_id: number
          joined_at: string
          user_id: string
        }
        Insert: {
          group_id: number
          joined_at?: string
          user_id?: string
        }
        Update: {
          group_id?: number
          joined_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          id: number
          language: string
          name: string
          slug: string
          welcome: string
        }
        Insert: {
          id?: number
          language: string
          name: string
          slug: string
          welcome: string
        }
        Update: {
          id?: number
          language?: string
          name?: string
          slug?: string
          welcome?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
          level: Database["public"]["Enums"]["english_level"]
          username: string
        }
        Insert: {
          created_at?: string
          display_name: string
          id: string
          level: Database["public"]["Enums"]["english_level"]
          username: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          level?: Database["public"]["Enums"]["english_level"]
          username?: string
        }
        Relationships: []
      }
      prompt_rerolls: {
        Row: {
          count: number
          local_date: string
          user_id: string
        }
        Insert: {
          count?: number
          local_date: string
          user_id?: string
        }
        Update: {
          count?: number
          local_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prompt_rerolls_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      prompts: {
        Row: {
          id: number
          level: Database["public"]["Enums"]["english_level"]
          text: string
          topic: string
        }
        Insert: {
          id?: number
          level: Database["public"]["Enums"]["english_level"]
          text: string
          topic: string
        }
        Update: {
          id?: number
          level?: Database["public"]["Enums"]["english_level"]
          text?: string
          topic?: string
        }
        Relationships: []
      }
      push_sent: {
        Row: {
          created_at: string
          key: string
        }
        Insert: {
          created_at?: string
          key: string
        }
        Update: {
          created_at?: string
          key?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      recording_groups: {
        Row: {
          created_at: string
          group_id: number
          recording_id: string
        }
        Insert: {
          created_at?: string
          group_id: number
          recording_id: string
        }
        Update: {
          created_at?: string
          group_id?: number
          recording_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recording_groups_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recording_groups_recording_id_fkey"
            columns: ["recording_id"]
            isOneToOne: false
            referencedRelation: "recordings"
            referencedColumns: ["id"]
          },
        ]
      }
      recordings: {
        Row: {
          created_at: string
          duration_ms: number
          hidden_at: string | null
          id: string
          is_public: boolean
          local_date: string
          mime_type: string
          peaks: number[] | null
          prompt_id: number
          storage_path: string
          user_id: string
        }
        Insert: {
          created_at?: string
          duration_ms: number
          hidden_at?: string | null
          id?: string
          is_public?: boolean
          local_date: string
          mime_type: string
          peaks?: number[] | null
          prompt_id: number
          storage_path: string
          user_id?: string
        }
        Update: {
          created_at?: string
          duration_ms?: number
          hidden_at?: string | null
          id?: string
          is_public?: boolean
          local_date?: string
          mime_type?: string
          peaks?: number[] | null
          prompt_id?: number
          storage_path?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recordings_prompt_id_fkey"
            columns: ["prompt_id"]
            isOneToOne: false
            referencedRelation: "prompts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recordings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          id: string
          reason: Database["public"]["Enums"]["report_reason"]
          recording_id: string
          reporter_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          reason: Database["public"]["Enums"]["report_reason"]
          recording_id: string
          reporter_id: string
        }
        Update: {
          created_at?: string
          id?: string
          reason?: Database["public"]["Enums"]["report_reason"]
          recording_id?: string
          reporter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_recording_id_fkey"
            columns: ["recording_id"]
            isOneToOne: false
            referencedRelation: "recordings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      roleplay_turns: {
        Row: {
          created_at: string
          duration_ms: number
          id: string
          local_date: string
          mime_type: string
          peaks: number[] | null
          roleplay_id: string
          speaker_id: string
          storage_path: string
          turn_index: number
        }
        Insert: {
          created_at?: string
          duration_ms: number
          id?: string
          local_date: string
          mime_type: string
          peaks?: number[] | null
          roleplay_id: string
          speaker_id?: string
          storage_path: string
          turn_index: number
        }
        Update: {
          created_at?: string
          duration_ms?: number
          id?: string
          local_date?: string
          mime_type?: string
          peaks?: number[] | null
          roleplay_id?: string
          speaker_id?: string
          storage_path?: string
          turn_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "roleplay_turns_roleplay_id_fkey"
            columns: ["roleplay_id"]
            isOneToOne: false
            referencedRelation: "roleplays"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roleplay_turns_speaker_id_fkey"
            columns: ["speaker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      roleplays: {
        Row: {
          ai_judge: boolean
          created_at: string
          current_turn_user: string | null
          end_seen: boolean
          ended_by: string | null
          finished_at: string | null
          id: string
          scene_id: number
          status: Database["public"]["Enums"]["roleplay_status"]
          user_a: string
          user_b: string
        }
        Insert: {
          ai_judge?: boolean
          created_at?: string
          current_turn_user?: string | null
          end_seen?: boolean
          ended_by?: string | null
          finished_at?: string | null
          id?: string
          scene_id: number
          status?: Database["public"]["Enums"]["roleplay_status"]
          user_a?: string
          user_b: string
        }
        Update: {
          ai_judge?: boolean
          created_at?: string
          current_turn_user?: string | null
          end_seen?: boolean
          ended_by?: string | null
          finished_at?: string | null
          id?: string
          scene_id?: number
          status?: Database["public"]["Enums"]["roleplay_status"]
          user_a?: string
          user_b?: string
        }
        Relationships: [
          {
            foreignKeyName: "roleplays_current_turn_user_fkey"
            columns: ["current_turn_user"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roleplays_ended_by_fkey"
            columns: ["ended_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roleplays_scene_id_fkey"
            columns: ["scene_id"]
            isOneToOne: false
            referencedRelation: "scenes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roleplays_user_a_fkey"
            columns: ["user_a"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roleplays_user_b_fkey"
            columns: ["user_b"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scenes: {
        Row: {
          goal: string
          id: number
          kind: Database["public"]["Enums"]["scene_kind"]
          level: Database["public"]["Enums"]["english_level"]
          role_a: string
          role_a_brief: string
          role_b: string
          role_b_brief: string
          title: string
          topic_id: number
          turns_per_role: number
        }
        Insert: {
          goal: string
          id?: number
          kind?: Database["public"]["Enums"]["scene_kind"]
          level: Database["public"]["Enums"]["english_level"]
          role_a: string
          role_a_brief: string
          role_b: string
          role_b_brief: string
          title: string
          topic_id: number
          turns_per_role?: number
        }
        Update: {
          goal?: string
          id?: number
          kind?: Database["public"]["Enums"]["scene_kind"]
          level?: Database["public"]["Enums"]["english_level"]
          role_a?: string
          role_a_brief?: string
          role_b?: string
          role_b_brief?: string
          title?: string
          topic_id?: number
          turns_per_role?: number
        }
        Relationships: [
          {
            foreignKeyName: "scenes_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      topics: {
        Row: {
          icon: string
          id: number
          name: string
        }
        Insert: {
          icon: string
          id?: number
          name: string
        }
        Update: {
          icon?: string
          id?: number
          name?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      acknowledge_roleplay_end: {
        Args: { roleplay_id: string }
        Returns: undefined
      }
      apply_block: {
        Args: { p_me: string; p_target: string }
        Returns: undefined
      }
      are_friends: { Args: { a: string; b: string }; Returns: boolean }
      assert_plausible_local_date: {
        Args: { p_local_date: string }
        Returns: undefined
      }
      block_author: { Args: { p_recording_id: string }; Returns: undefined }
      block_user: { Args: { p_username: string }; Returns: undefined }
      can_hear: {
        Args: { p_recording_id: string; p_viewer: string }
        Returns: boolean
      }
      can_view_recording: { Args: { p_path: string }; Returns: boolean }
      cancel_roleplay_invite: {
        Args: { roleplay_id: string }
        Returns: undefined
      }
      daily_prompt: {
        Args: { p_local_date: string }
        Returns: {
          id: number
          level: Database["public"]["Enums"]["english_level"]
          rerolls_left: number
          text: string
          topic: string
        }[]
      }
      end_roleplay: {
        Args: { roleplay_id: string }
        Returns: {
          ai_judge: boolean
          created_at: string
          current_turn_user: string | null
          end_seen: boolean
          ended_by: string | null
          finished_at: string | null
          id: string
          scene_id: number
          status: Database["public"]["Enums"]["roleplay_status"]
          user_a: string
          user_b: string
        }
        SetofOptions: {
          from: "*"
          to: "roleplays"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      feed: {
        Args: {
          p_before?: string
          p_group_id?: number
          p_limit?: number
          p_username?: string
        }
        Returns: {
          created_at: string
          display_name: string
          duration_ms: number
          group_ids: number[]
          group_names: string[]
          is_friend: boolean
          is_hidden: boolean
          is_mine: boolean
          level: Database["public"]["Enums"]["english_level"]
          local_date: string
          mime_type: string
          peaks: number[]
          prompt_text: string
          recording_id: string
          shared_public: boolean
          storage_path: string
          username: string
        }[]
      }
      delete_my_account_data: { Args: never; Returns: undefined }
      delete_push_subscription: {
        Args: { p_endpoint: string }
        Returns: undefined
      }
      fill_recording_peaks: {
        Args: { p_id: string; p_peaks: number[] }
        Returns: boolean
      }
      friend_overview: {
        Args: { p_local_date: string }
        Returns: {
          created_at: string
          display_name: string
          friendship_id: string
          kind: string
          spoke_today: boolean
          user_id: string
          username: string
        }[]
      }
      friend_relation: { Args: { p_other: string }; Returns: string }
      group_list: {
        Args: never
        Returns: {
          id: number
          is_member: boolean
          language: string
          member_count: number
          name: string
          slug: string
          welcome: string
        }[]
      }
      invite_to_roleplay: {
        Args: { p_ai_judge?: boolean; p_friend_id: string; p_scene_id: number }
        Returns: {
          ai_judge: boolean
          created_at: string
          current_turn_user: string | null
          end_seen: boolean
          ended_by: string | null
          finished_at: string | null
          id: string
          scene_id: number
          status: Database["public"]["Enums"]["roleplay_status"]
          user_a: string
          user_b: string
        }
        SetofOptions: {
          from: "*"
          to: "roleplays"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      is_blocked_between: { Args: { a: string; b: string }; Returns: boolean }
      is_my_turn: { Args: { roleplay_id: string }; Returns: boolean }
      is_roleplay_participant: {
        Args: { roleplay_id: string }
        Returns: boolean
      }
      join_group: { Args: { p_slug: string }; Returns: undefined }
      leave_group: { Args: { p_slug: string }; Returns: undefined }
      lookup_username: {
        Args: { p_username: string }
        Returns: {
          display_name: string
          relation: string
          username: string
        }[]
      }
      my_blocks: {
        Args: never
        Returns: {
          created_at: string
          display_name: string
          username: string
        }[]
      }
      my_stats: {
        Args: { p_local_date: string }
        Returns: {
          active_today: boolean
          best_streak: number
          days: number
          total_ms: number
          week: string[]
        }[]
      }
      my_streak: {
        Args: { p_local_date: string }
        Returns: {
          active_today: boolean
          days: number
        }[]
      }
      my_unseen_endings: {
        Args: never
        Returns: {
          id: string
          partner_name: string
          scene_title: string
        }[]
      }
      normalize_username: { Args: { p_username: string }; Returns: string }
      prompt_at: {
        Args: { p_local_date: string; p_position: number }
        Returns: {
          id: number
          level: Database["public"]["Enums"]["english_level"]
          text: string
          topic: string
        }
        SetofOptions: {
          from: "*"
          to: "prompts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      public_profile: {
        Args: { p_local_date: string; p_username: string }
        Returns: {
          display_name: string
          friendship_id: string
          level: Database["public"]["Enums"]["english_level"]
          relation: string
          shared_count: number
          streak_active: boolean
          streak_days: number
          username: string
        }[]
      }
      report_recording: {
        Args: {
          p_id: string
          p_reason: Database["public"]["Enums"]["report_reason"]
        }
        Returns: undefined
      }
      reroll_prompt: {
        Args: { p_local_date: string }
        Returns: {
          id: number
          level: Database["public"]["Enums"]["english_level"]
          rerolls_left: number
          text: string
          topic: string
        }[]
      }
      respond_to_friend_request: {
        Args: { accept: boolean; request_id: string }
        Returns: {
          addressee_id: string
          created_at: string
          id: string
          requester_id: string
          status: Database["public"]["Enums"]["friendship_status"]
        }
        SetofOptions: {
          from: "*"
          to: "friendships"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      respond_to_roleplay: {
        Args: { accept: boolean; roleplay_id: string }
        Returns: {
          ai_judge: boolean
          created_at: string
          current_turn_user: string | null
          end_seen: boolean
          ended_by: string | null
          finished_at: string | null
          id: string
          scene_id: number
          status: Database["public"]["Enums"]["roleplay_status"]
          user_a: string
          user_b: string
        }
        SetofOptions: {
          from: "*"
          to: "roleplays"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      roleplay_inbox: {
        Args: never
        Returns: {
          ended_by_partner: boolean
          i_am_a: boolean
          id: string
          last_activity: string
          level: Database["public"]["Enums"]["english_level"]
          my_role: string
          needs_me: boolean
          partner_id: string
          partner_name: string
          scene_id: number
          scene_title: string
          status: Database["public"]["Enums"]["roleplay_status"]
          topic_icon: string
          topic_name: string
          total_turns: number
          turns_done: number
        }[]
      }
      roleplay_needs_me_count: { Args: never; Returns: number }
      save_push_subscription: {
        Args: { p_auth: string; p_endpoint: string; p_p256dh: string }
        Returns: undefined
      }
      send_friend_request: { Args: { p_username: string }; Returns: string }
      set_recording_visibility: {
        Args: { p_group_ids: number[]; p_id: string; p_public: boolean }
        Returns: undefined
      }
      unblock_user: { Args: { p_username: string }; Returns: undefined }
      user_streak: {
        Args: { p_local_date: string; p_user: string }
        Returns: {
          active_today: boolean
          days: number
        }[]
      }
    }
    Enums: {
      debate_result_status: "pending" | "done" | "failed"
      debate_winner: "a" | "b" | "draw"
      english_level: "A2" | "B1" | "B2"
      friendship_status: "pending" | "accepted" | "declined"
      report_reason:
        | "inappropriate"
        | "bullying"
        | "personal_info"
        | "spam"
        | "other"
      roleplay_status: "invited" | "active" | "finished" | "declined"
      scene_kind: "roleplay" | "debate"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      debate_result_status: ["pending", "done", "failed"],
      debate_winner: ["a", "b", "draw"],
      english_level: ["A2", "B1", "B2"],
      friendship_status: ["pending", "accepted", "declined"],
      report_reason: [
        "inappropriate",
        "bullying",
        "personal_info",
        "spam",
        "other",
      ],
      roleplay_status: ["invited", "active", "finished", "declined"],
      scene_kind: ["roleplay", "debate"],
    },
  },
} as const
