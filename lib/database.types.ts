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
      recordings: {
        Row: {
          created_at: string
          duration_ms: number
          id: string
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
          id?: string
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
          id?: string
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
            foreignKeyName: "roleplays_ended_by_fkey"
            columns: ["ended_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roleplays_current_turn_user_fkey"
            columns: ["current_turn_user"]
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
      are_friends: { Args: { a: string; b: string }; Returns: boolean }
      assert_plausible_local_date: {
        Args: { p_local_date: string }
        Returns: undefined
      }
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
      invite_to_roleplay: {
        Args: { p_friend_id: string; p_scene_id: number }
        Returns: {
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
      is_my_turn: { Args: { roleplay_id: string }; Returns: boolean }
      is_roleplay_participant: {
        Args: { roleplay_id: string }
        Returns: boolean
      }
      lookup_username: {
        Args: { p_username: string }
        Returns: {
          display_name: string
          relation: string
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
      send_friend_request: { Args: { p_username: string }; Returns: string }
    }
    Enums: {
      english_level: "A2" | "B1" | "B2"
      friendship_status: "pending" | "accepted" | "declined"
      roleplay_status: "invited" | "active" | "finished" | "declined"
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
      english_level: ["A2", "B1", "B2"],
      friendship_status: ["pending", "accepted", "declined"],
      roleplay_status: ["invited", "active", "finished", "declined"],
    },
  },
} as const
