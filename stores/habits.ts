import { defineStore } from 'pinia'
import type { Database } from '~/types/database'
import type { Habit, HabitLog, Category } from '~/types/database'
import { format, isToday, isYesterday, startOfWeek, endOfWeek, differenceInDays } from 'date-fns'

type SupabaseClient = ReturnType<typeof useSupabaseClient<Database>>

export const useHabitsStore = defineStore('habits', {
  state: () => ({
    habits: [] as Habit[],
    categories: [] as Category[],
    habitLogs: [] as HabitLog[],
    loading: false,
    error: null as string | null,
    selectedHabit: null as Habit | null,
    selectedTemplate: null as any,
    isFormOpen: false,
  }),

  getters: {
    activeHabits: (state) => 
      state.habits.filter(habit => habit.status === 'active'),
    
    pausedHabits: (state) => 
      state.habits.filter(habit => habit.status === 'paused'),

    archivedHabits: (state) => 
      state.habits.filter(habit => habit.status === 'archived'),

    habitsByCategory: (state) => {
      return state.categories.map(category => ({
        ...category,
        habits: state.habits.filter(habit => habit.category_id === category.id)
      }))
    },

    todaysLogs: (state) => {
      const today = format(new Date(), 'yyyy-MM-dd')
      return state.habitLogs.filter(log => log.date === today)
    },

    getHabitStreak: (state) => (habitId: string) => {
      const logs = state.habitLogs
        .filter(log => log.habit_id === habitId)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

      if (logs.length === 0) return 0

      let streak = 0
      const today = new Date()
      let currentDate = new Date()

      // Check if there's a log for today
      const todayLog = logs.find(log => log.date === format(today, 'yyyy-MM-dd'))
      if (!todayLog) {
        // If no log today, check yesterday
        currentDate = new Date(today.getTime() - 24 * 60 * 60 * 1000)
      }

      // Count consecutive days
      for (const log of logs) {
        const logDate = format(currentDate, 'yyyy-MM-dd')
        if (log.date === logDate) {
          streak++
          currentDate = new Date(currentDate.getTime() - 24 * 60 * 60 * 1000)
        } else {
          break
        }
      }

      return streak
    },

    getHabitCompletionRate: (state) => (habitId: string, days: number = 30) => {
      const habit = state.habits.find(h => h.id === habitId)
      if (!habit) return 0

      const endDate = new Date()
      const startDate = new Date(endDate.getTime() - (days - 1) * 24 * 60 * 60 * 1000)
      
      const logsInPeriod = state.habitLogs.filter(log => {
        if (log.habit_id !== habitId) return false
        const logDate = new Date(log.date)
        return logDate >= startDate && logDate <= endDate
      })

      return Math.round((logsInPeriod.length / days) * 100)
    },

    isHabitCompletedToday: (state) => (habitId: string) => {
      const today = format(new Date(), 'yyyy-MM-dd')
      return state.habitLogs.some(log => 
        log.habit_id === habitId && log.date === today
      )
    },

    getTotalCompletions: (state) => (habitId: string) => {
      return state.habitLogs.filter(log => log.habit_id === habitId).length
    },
  },

  actions: {
    setLoading(loading: boolean) {
      this.loading = loading
    },

    setError(error: string | null) {
      this.error = error
    },

    openForm(habit?: Habit, template?: any) {
      this.selectedHabit = habit || null
      this.selectedTemplate = template || null
      this.isFormOpen = true
    },

    closeForm() {
      this.selectedHabit = null
      this.selectedTemplate = null
      this.isFormOpen = false
    },

    async fetchCategories() {
      const supabase = useSupabaseClient<Database>()
      
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .order('name')

        if (error) throw error
        this.categories = data || []
      } catch (err: any) {
        this.setError(err.message)
        console.error('Error fetching categories:', err)
      }
    },

    async fetchHabits() {
      const supabase = useSupabaseClient<Database>()
      const user = useSupabaseUser()
      
      if (!user.value) return

      this.setLoading(true)
      
      try {
        const { data, error } = await supabase
          .from('habits')
          .select(`
            *,
            category:categories(*)
          `)
          .eq('user_id', user.value.id)
          .order('created_at', { ascending: false })

        if (error) throw error
        this.habits = data || []
      } catch (err: any) {
        this.setError(err.message)
        console.error('Error fetching habits:', err)
      } finally {
        this.setLoading(false)
      }
    },

    async fetchHabitLogs(habitIds?: string[]) {
      const supabase = useSupabaseClient<Database>()
      const user = useSupabaseUser()
      
      if (!user.value) return

      try {
        let query = supabase
          .from('habit_logs')
          .select('*')
          .eq('user_id', user.value.id)

        if (habitIds && habitIds.length > 0) {
          query = query.in('habit_id', habitIds)
        }

        const { data, error } = await query.order('date', { ascending: false })

        if (error) throw error
        this.habitLogs = data || []
      } catch (err: any) {
        this.setError(err.message)
        console.error('Error fetching habit logs:', err)
      }
    },

    async createHabit(habitData: Database['public']['Tables']['habits']['Insert']) {
      const supabase = useSupabaseClient<Database>()
      const user = useSupabaseUser()
      
      if (!user.value || !user.value.id) throw new Error('User not authenticated')

      this.setLoading(true)
      
      try {
        const { data, error } = await supabase
          .from('habits')
          .insert({
            ...habitData,
            user_id: user.value.id,
          })
          .select(`
            *,
            category:categories(*)
          `)
          .single()

        if (error) throw error
        
        this.habits.unshift(data)
        this.closeForm()
        
        return { success: true, data }
      } catch (err: any) {
        this.setError(err.message)
        return { success: false, error: err.message }
      } finally {
        this.setLoading(false)
      }
    },

    async updateHabit(habitId: string, updates: Database['public']['Tables']['habits']['Update']) {
      const supabase = useSupabaseClient<Database>()
      
      this.setLoading(true)
      
      try {
        const { data, error } = await supabase
          .from('habits')
          .update(updates)
          .eq('id', habitId)
          .select(`
            *,
            category:categories(*)
          `)
          .single()

        if (error) throw error
        
        const index = this.habits.findIndex(h => h.id === habitId)
        if (index !== -1) {
          this.habits[index] = data
        }
        
        this.closeForm()
        
        return { success: true, data }
      } catch (err: any) {
        this.setError(err.message)
        return { success: false, error: err.message }
      } finally {
        this.setLoading(false)
      }
    },

    async deleteHabit(habitId: string) {
      const supabase = useSupabaseClient<Database>()
      
      try {
        const { error } = await supabase
          .from('habits')
          .delete()
          .eq('id', habitId)

        if (error) throw error
        
        this.habits = this.habits.filter(h => h.id !== habitId)
        this.habitLogs = this.habitLogs.filter(log => log.habit_id !== habitId)
        
        return { success: true }
      } catch (err: any) {
        this.setError(err.message)
        return { success: false, error: err.message }
      }
    },

    async logHabit(habitId: string, date?: string, value: number = 1, notes?: string) {
      const supabase = useSupabaseClient<Database>()
      const user = useSupabaseUser()
      
      if (!user.value) throw new Error('User not authenticated')

      const logDate = date || format(new Date(), 'yyyy-MM-dd')
      
      try {
        // Check if log already exists for this date
        const existingLog = this.habitLogs.find(
          log => log.habit_id === habitId && log.date === logDate
        )

        if (existingLog) {
          // Update existing log
          const { data, error } = await supabase
            .from('habit_logs')
            .update({ value, notes })
            .eq('id', existingLog.id)
            .select()
            .single()

          if (error) throw error
          
          const index = this.habitLogs.findIndex(log => log.id === existingLog.id)
          if (index !== -1) {
            this.habitLogs[index] = data
          }
        } else {
          // Create new log
          const { data, error } = await supabase
            .from('habit_logs')
            .insert({
              habit_id: habitId,
              user_id: user.value.id,
              date: logDate,
              value,
              notes,
            })
            .select()
            .single()

          if (error) throw error
          
          this.habitLogs.unshift(data)
        }
        
        // Check for achievements after logging
        await this.checkAchievements(habitId)
        
        return { success: true }
      } catch (err: any) {
        this.setError(err.message)
        return { success: false, error: err.message }
      }
    },

    async deleteHabitLog(logId: string) {
      const supabase = useSupabaseClient<Database>()
      
      try {
        const { error } = await supabase
          .from('habit_logs')
          .delete()
          .eq('id', logId)

        if (error) throw error
        
        this.habitLogs = this.habitLogs.filter(log => log.id !== logId)
        
        return { success: true }
      } catch (err: any) {
        this.setError(err.message)
        return { success: false, error: err.message }
      }
    },

    async checkAchievements(habitId?: string) {
      const achievementsStore = useAchievementsStore()
      await achievementsStore.checkAndAwardAchievements(habitId)
    },

    clearError() {
      this.error = null
    }
  }
})
