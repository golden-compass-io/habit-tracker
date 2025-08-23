import { defineStore } from 'pinia'
import type { Database } from '~/types/database'
import type { Achievement, UserAchievement } from '~/types/database'

export const useAchievementsStore = defineStore('achievements', {
  state: () => ({
    achievements: [] as Achievement[],
    userAchievements: [] as UserAchievement[],
    loading: false,
    error: null as string | null,
    newAchievement: null as UserAchievement | null,
  }),

  getters: {
    earnedAchievements: (state) => 
      state.userAchievements.map(ua => ua.achievement),
    
    availableAchievements: (state) => 
      state.achievements.filter(achievement => 
        !state.userAchievements.some(ua => ua.achievement_id === achievement.id)
      ),

    achievementsByBadgeType: (state) => {
      const grouped = {
        bronze: [] as Achievement[],
        silver: [] as Achievement[],
        gold: [] as Achievement[]
      }
      
      state.achievements.forEach(achievement => {
        if (achievement.badge_type in grouped) {
          grouped[achievement.badge_type as keyof typeof grouped].push(achievement)
        }
      })
      
      return grouped
    },

    totalEarnedAchievements: (state) => state.userAchievements.length,

    achievementProgress: (state) => {
      if (state.achievements.length === 0) return 0
      return Math.round((state.userAchievements.length / state.achievements.length) * 100)
    },

    hasEarned: (state) => (achievementId: string) => {
      return state.userAchievements.some(ua => ua.achievement_id === achievementId)
    },
  },

  actions: {
    setLoading(loading: boolean) {
      this.loading = loading
    },

    setError(error: string | null) {
      this.error = error
    },

    setNewAchievement(achievement: UserAchievement | null) {
      this.newAchievement = achievement
    },

    async fetchAchievements() {
      const supabase = useSupabaseClient<Database>()
      
      try {
        const { data, error } = await supabase
          .from('achievements')
          .select('*')
          .order('requirement_value')

        if (error) throw error
        this.achievements = data || []
      } catch (err: any) {
        this.setError(err.message)
        console.error('Error fetching achievements:', err)
      }
    },

    async fetchUserAchievements() {
      const supabase = useSupabaseClient<Database>()
      const authStore = useAuthStore()
      
      if (!authStore.user) return

      try {
        const { data, error } = await supabase
          .from('user_achievements')
          .select(`
            *,
            achievement:achievements(*),
            habit:habits(*)
          `)
          .eq('user_id', authStore.user.id)
          .order('earned_at', { ascending: false })

        if (error) throw error
        this.userAchievements = data || []
      } catch (err: any) {
        this.setError(err.message)
        console.error('Error fetching user achievements:', err)
      }
    },

    async checkAndAwardAchievements(habitId?: string) {
      const authStore = useAuthStore()
      const habitsStore = useHabitsStore()
      
      if (!authStore.user) return

      const supabase = useSupabaseClient<Database>()
      
      try {
        // Get all achievements that haven't been earned yet
        const availableAchievements = this.availableAchievements

        for (const achievement of availableAchievements) {
          let shouldAward = false

          switch (achievement.requirement_type) {
            case 'first_completion':
              if (habitsStore.habitLogs.length >= achievement.requirement_value) {
                shouldAward = true
              }
              break

            case 'streak':
              if (habitId) {
                const streak = habitsStore.getHabitStreak(habitId)
                if (streak >= achievement.requirement_value) {
                  shouldAward = true
                }
              }
              break

            case 'active_habits':
              if (habitsStore.activeHabits.length >= achievement.requirement_value) {
                shouldAward = true
              }
              break

            case 'total_completions':
              if (habitsStore.habitLogs.length >= achievement.requirement_value) {
                shouldAward = true
              }
              break
          }

          if (shouldAward) {
            await this.awardAchievement(achievement.id, habitId)
          }
        }
      } catch (err: any) {
        console.error('Error checking achievements:', err)
      }
    },

    async awardAchievement(achievementId: string, habitId?: string) {
      const supabase = useSupabaseClient<Database>()
      const authStore = useAuthStore()
      
      if (!authStore.user) return

      try {
        const { data, error } = await supabase
          .from('user_achievements')
          .insert({
            user_id: authStore.user.id,
            achievement_id: achievementId,
            habit_id: habitId || null,
          })
          .select(`
            *,
            achievement:achievements(*),
            habit:habits(*)
          `)
          .single()

        if (error) {
          // If it's a duplicate key error, ignore it
          if (error.code === '23505') {
            return
          }
          throw error
        }

        // Add to user achievements
        this.userAchievements.unshift(data)
        
        // Set new achievement for notification
        this.setNewAchievement(data)
        
        // Clear notification after 5 seconds
        setTimeout(() => {
          this.setNewAchievement(null)
        }, 5000)

        console.log('Achievement awarded:', data.achievement.name)
      } catch (err: any) {
        console.error('Error awarding achievement:', err)
      }
    },

    dismissNewAchievement() {
      this.setNewAchievement(null)
    },

    clearError() {
      this.error = null
    }
  }
})