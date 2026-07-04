export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          role: 'adult' | 'parent' | 'therapist' | 'admin';
          avatar_url: string | null;
          onboarding_completed: boolean;
          language: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          email: string;
          role: 'adult' | 'parent' | 'therapist' | 'admin';
          avatar_url?: string | null;
          onboarding_completed?: boolean;
          language?: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      child_profiles: {
        Row: {
          id: string;
          parent_id: string;
          full_name: string;
          age: number;
          birth_date: string | null;
          mascot: 'panda' | 'fox' | 'owl' | 'rabbit';
          screen_time_limit: number;
          coins: number;
          level: number;
          xp: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          parent_id: string;
          full_name: string;
          age: number;
          birth_date?: string | null;
          mascot?: 'panda' | 'fox' | 'owl' | 'rabbit';
          screen_time_limit?: number;
        };
        Update: Partial<Database['public']['Tables']['child_profiles']['Insert']>;
      };
      exercises: {
        Row: {
          id: string;
          disorder_id: string;
          type: string;
          title: string;
          description: string | null;
          content: Json;
          difficulty: number;
          target_age_min: number | null;
          target_age_max: number | null;
          audio_url: string | null;
          image_url: string | null;
          duration_seconds: number;
          is_active: boolean;
          order_index: number;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['exercises']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['exercises']['Insert']>;
      };
      voice_records: {
        Row: {
          id: string;
          user_id: string | null;
          child_id: string | null;
          exercise_id: string | null;
          custom_exercise_id: string | null;
          audio_url: string;
          duration_seconds: number | null;
          transcript: string | null;
          expected_text: string | null;
          pronunciation_score: number | null;
          fluency_score: number | null;
          speed_score: number | null;
          overall_score: number | null;
          phoneme_analysis: Json | null;
          therapist_notes: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['voice_records']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['voice_records']['Insert']>;
      };
    };
    Enums: {
      user_role: 'adult' | 'parent' | 'therapist' | 'admin';
      disorder_type: 'articulation' | 'stuttering' | 'apraxia' | 'aphasia' | 'phonological' | 'dyslexia';
      mascot_type: 'panda' | 'fox' | 'owl' | 'rabbit';
      exercise_type: string;
      report_type: 'weekly' | 'monthly' | 'custom';
    };
  };
}
