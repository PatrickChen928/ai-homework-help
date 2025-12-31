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
      profiles: {
        Row: {
          id: string
          username: string | null
          full_name: string | null
          avatar_url: string | null
          grade_level: string | null
          school_name: string | null
          preferred_subjects: string[] | null
          learning_style: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          username?: string | null
          full_name?: string | null
          avatar_url?: string | null
          grade_level?: string | null
          school_name?: string | null
          preferred_subjects?: string[] | null
          learning_style?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          username?: string | null
          full_name?: string | null
          avatar_url?: string | null
          grade_level?: string | null
          school_name?: string | null
          preferred_subjects?: string[] | null
          learning_style?: string
          created_at?: string
          updated_at?: string
        }
      }
      conversations: {
        Row: {
          id: string
          user_id: string
          title: string | null
          subject: string | null
          status: string
          problem_solved: boolean
          difficulty_level: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title?: string | null
          subject?: string | null
          status?: string
          problem_solved?: boolean
          difficulty_level?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string | null
          subject?: string | null
          status?: string
          problem_solved?: boolean
          difficulty_level?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          role: 'user' | 'assistant' | 'system' | 'tool'
          content: string
          metadata: Json
          tool_calls: Json | null
          tool_results: Json | null
          image_urls: string[] | null
          created_at: string
        }
        Insert: {
          id?: string
          conversation_id: string
          role: 'user' | 'assistant' | 'system' | 'tool'
          content: string
          metadata?: Json
          tool_calls?: Json | null
          tool_results?: Json | null
          image_urls?: string[] | null
          created_at?: string
        }
        Update: {
          id?: string
          conversation_id?: string
          role?: 'user' | 'assistant' | 'system' | 'tool'
          content?: string
          metadata?: Json
          tool_calls?: Json | null
          tool_results?: Json | null
          image_urls?: string[] | null
          created_at?: string
        }
      }
      uploaded_images: {
        Row: {
          id: string
          user_id: string
          conversation_id: string | null
          storage_path: string
          original_filename: string | null
          mime_type: string | null
          size_bytes: number | null
          ocr_text: string | null
          ocr_confidence: number | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          conversation_id?: string | null
          storage_path: string
          original_filename?: string | null
          mime_type?: string | null
          size_bytes?: number | null
          ocr_text?: string | null
          ocr_confidence?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          conversation_id?: string | null
          storage_path?: string
          original_filename?: string | null
          mime_type?: string | null
          size_bytes?: number | null
          ocr_text?: string | null
          ocr_confidence?: number | null
          created_at?: string
        }
      }
      knowledge_documents: {
        Row: {
          id: string
          subject: string
          grade_level: string | null
          chapter: string | null
          topic: string
          content: string
          source: string | null
          difficulty_level: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          subject: string
          grade_level?: string | null
          chapter?: string | null
          topic: string
          content: string
          source?: string | null
          difficulty_level?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          subject?: string
          grade_level?: string | null
          chapter?: string | null
          topic?: string
          content?: string
          source?: string | null
          difficulty_level?: number
          created_at?: string
          updated_at?: string
        }
      }
      knowledge_embeddings: {
        Row: {
          id: string
          document_id: string
          chunk_index: number
          chunk_text: string
          embedding: number[] | null
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          document_id: string
          chunk_index?: number
          chunk_text: string
          embedding?: number[] | null
          metadata?: Json
          created_at?: string
        }
        Update: {
          id?: string
          document_id?: string
          chunk_index?: number
          chunk_text?: string
          embedding?: number[] | null
          metadata?: Json
          created_at?: string
        }
      }
      learning_records: {
        Row: {
          id: string
          user_id: string
          conversation_id: string | null
          knowledge_point: string
          subject: string
          mastery_level: number
          attempts: number
          correct_count: number
          last_practiced_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          conversation_id?: string | null
          knowledge_point: string
          subject: string
          mastery_level?: number
          attempts?: number
          correct_count?: number
          last_practiced_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          conversation_id?: string | null
          knowledge_point?: string
          subject?: string
          mastery_level?: number
          attempts?: number
          correct_count?: number
          last_practiced_at?: string
          created_at?: string
          updated_at?: string
        }
      }
      learning_sessions: {
        Row: {
          id: string
          user_id: string
          date: string
          total_time_seconds: number
          problems_attempted: number
          problems_solved: number
          subjects_studied: string[] | null
          knowledge_points_practiced: string[] | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date?: string
          total_time_seconds?: number
          problems_attempted?: number
          problems_solved?: number
          subjects_studied?: string[] | null
          knowledge_points_practiced?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          total_time_seconds?: number
          problems_attempted?: number
          problems_solved?: number
          subjects_studied?: string[] | null
          knowledge_points_practiced?: string[] | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Functions: {
      match_knowledge: {
        Args: {
          query_embedding: number[]
          match_threshold?: number
          match_count?: number
          filter_subject?: string | null
          filter_grade?: string | null
        }
        Returns: {
          id: string
          document_id: string
          chunk_text: string
          subject: string
          topic: string
          similarity: number
        }[]
      }
    }
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Conversation = Database['public']['Tables']['conversations']['Row']
export type Message = Database['public']['Tables']['messages']['Row']
export type UploadedImage = Database['public']['Tables']['uploaded_images']['Row']
export type KnowledgeDocument = Database['public']['Tables']['knowledge_documents']['Row']
export type LearningRecord = Database['public']['Tables']['learning_records']['Row']
export type LearningSession = Database['public']['Tables']['learning_sessions']['Row']
