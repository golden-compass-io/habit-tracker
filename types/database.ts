export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string
          name: string
          color: string
          icon: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          color?: string
          icon?: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          color?: string
          icon?: string
          created_at?: string
        }
      }
      habits: {
        Row: {
          id: string
          user_id: string
          category_id: string | null
          title: string
          description: string | null
          frequency: 'daily' | 'weekly' | 'monthly'
          status: 'active' | 'paused' | 'archived'
          target_value: number
          unit: string
          reminder_time: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          category_id?: string | null
          title: string
          description?: string | null
          frequency?: 'daily' | 'weekly' | 'monthly'
          status?: 'active' | 'paused' | 'archived'
          target_value?: number
          unit?: string
          reminder_time?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          category_id?: string | null
          title?: string
          description?: string | null
          frequency?: 'daily' | 'weekly' | 'monthly'
          status?: 'active' | 'paused' | 'archived'
          target_value?: number
          unit?: string
          reminder_time?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      habit_logs: {
        Row: {
          id: string
          habit_id: string
          user_id: string
          date: string
          value: number
          notes: string | null
          goal_contribution: boolean
          created_at: string
        }
        Insert: {
          id?: string
          habit_id: string
          user_id: string
          date: string
          value?: number
          notes?: string | null
          goal_contribution?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          habit_id?: string
          user_id?: string
          date?: string
          value?: number
          notes?: string | null
          goal_contribution?: boolean
          created_at?: string
        }
      }
      habit_goals: {
        Row: {
          id: string
          user_id: string
          habit_id: string
          goal_type: 'weekly' | 'monthly'
          target_value: number
          period_start: string
          period_end: string
          current_value: number
          status: 'active' | 'completed' | 'failed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          habit_id: string
          goal_type: 'weekly' | 'monthly'
          target_value: number
          period_start: string
          period_end: string
          current_value?: number
          status?: 'active' | 'completed' | 'failed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          habit_id?: string
          goal_type?: 'weekly' | 'monthly'
          target_value?: number
          period_start?: string
          period_end?: string
          current_value?: number
          status?: 'active' | 'completed' | 'failed'
          created_at?: string
          updated_at?: string
        }
      }
      achievements: {
        Row: {
          id: string
          name: string
          description: string | null
          icon: string | null
          badge_type: string
          requirement_type: string
          requirement_value: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          icon?: string | null
          badge_type?: string
          requirement_type: string
          requirement_value: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          icon?: string | null
          badge_type?: string
          requirement_type?: string
          requirement_value?: number
          created_at?: string
        }
      }
      user_achievements: {
        Row: {
          id: string
          user_id: string
          achievement_id: string
          habit_id: string | null
          earned_at: string
        }
        Insert: {
          id?: string
          user_id: string
          achievement_id: string
          habit_id?: string | null
          earned_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          achievement_id?: string
          habit_id?: string | null
          earned_at?: string
        }
      }
      habit_templates: {
        Row: {
          id: string
          category_id: string | null
          title: string
          description: string | null
          frequency: 'daily' | 'weekly' | 'monthly'
          target_value: number
          unit: string
          difficulty_level: number
          popularity_score: number
          tags: string[]
          icon: string | null
          created_at: string
        }
        Insert: {
          id?: string
          category_id?: string | null
          title: string
          description?: string | null
          frequency?: 'daily' | 'weekly' | 'monthly'
          target_value?: number
          unit?: string
          difficulty_level?: number
          popularity_score?: number
          tags?: string[]
          icon?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          category_id?: string | null
          title?: string
          description?: string | null
          frequency?: 'daily' | 'weekly' | 'monthly'
          target_value?: number
          unit?: string
          difficulty_level?: number
          popularity_score?: number
          tags?: string[]
          icon?: string | null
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
      habit_frequency: 'daily' | 'weekly' | 'monthly'
      habit_status: 'active' | 'paused' | 'archived'
    }
  }
}

export type Habit = Database['public']['Tables']['habits']['Row'] & {
  category?: Database['public']['Tables']['categories']['Row']
  logs?: HabitLog[]
  currentStreak?: number
  longestStreak?: number
  completionRate?: number
}

export type HabitLog = Database['public']['Tables']['habit_logs']['Row']

export type Category = Database['public']['Tables']['categories']['Row']

export type Achievement = Database['public']['Tables']['achievements']['Row']

export type UserAchievement = Database['public']['Tables']['user_achievements']['Row'] & {
  achievement: Achievement
  habit?: Habit
}

export type HabitTemplate = Database['public']['Tables']['habit_templates']['Row'] & {
  category?: Category
}

export type HabitGoal = Database['public']['Tables']['habit_goals']['Row'] & {
  habit?: Habit
}