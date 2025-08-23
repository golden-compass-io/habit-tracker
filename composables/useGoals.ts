import type { HabitGoal } from '~/types/database'

export const useGoals = () => {
  const supabase = useSupabaseClient()
  const { user } = useUser()

  // State
  const goals = ref<HabitGoal[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Fetch current week/month goals
  const fetchCurrentGoals = async () => {
    if (!user.value) return

    try {
      loading.value = true
      error.value = null

      const now = new Date()
      const { data, error: fetchError } = await supabase
        .from('habit_goals')
        .select(`
          *,
          habit:habits(*)
        `)
        .eq('user_id', user.value.id)
        .lte('period_start', now.toISOString().split('T')[0])
        .gte('period_end', now.toISOString().split('T')[0])
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError

      goals.value = data || []
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch goals'
      console.error('Error fetching goals:', err)
    } finally {
      loading.value = false
    }
  }

  // Create a new goal
  const createGoal = async (goalData: {
    habit_id: string
    goal_type: 'weekly' | 'monthly'
    target_value: number
    period_start: string
    period_end: string
  }) => {
    if (!user.value) return { success: false, error: 'User not authenticated' }

    try {
      loading.value = true
      error.value = null

      const { data, error: createError } = await supabase
        .from('habit_goals')
        .insert({
          ...goalData,
          user_id: user.value.id,
          current_value: 0,
          status: 'active'
        })
        .select(`
          *,
          habit:habits(*)
        `)
        .single()

      if (createError) throw createError

      if (data) {
        goals.value.unshift(data)
      }

      return { success: true, data }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create goal'
      error.value = errorMessage
      console.error('Error creating goal:', err)
      return { success: false, error: errorMessage }
    } finally {
      loading.value = false
    }
  }

  // Update goal
  const updateGoal = async (goalId: string, updates: Partial<HabitGoal>) => {
    if (!user.value) return { success: false, error: 'User not authenticated' }

    try {
      loading.value = true
      error.value = null

      const { data, error: updateError } = await supabase
        .from('habit_goals')
        .update(updates)
        .eq('id', goalId)
        .eq('user_id', user.value.id)
        .select(`
          *,
          habit:habits(*)
        `)
        .single()

      if (updateError) throw updateError

      if (data) {
        const index = goals.value.findIndex(g => g.id === goalId)
        if (index !== -1) {
          goals.value[index] = data
        }
      }

      return { success: true, data }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update goal'
      error.value = errorMessage
      console.error('Error updating goal:', err)
      return { success: false, error: errorMessage }
    } finally {
      loading.value = false
    }
  }

  // Delete goal
  const deleteGoal = async (goalId: string) => {
    if (!user.value) return { success: false, error: 'User not authenticated' }

    try {
      loading.value = true
      error.value = null

      const { error: deleteError } = await supabase
        .from('habit_goals')
        .delete()
        .eq('id', goalId)
        .eq('user_id', user.value.id)

      if (deleteError) throw deleteError

      goals.value = goals.value.filter(g => g.id !== goalId)

      return { success: true }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete goal'
      error.value = errorMessage
      console.error('Error deleting goal:', err)
      return { success: false, error: errorMessage }
    } finally {
      loading.value = false
    }
  }

  // Get goals by type
  const getGoalsByType = (type: 'weekly' | 'monthly') => {
    return computed(() => goals.value.filter(g => g.goal_type === type))
  }

  // Get goal progress percentage
  const getGoalProgress = (goal: HabitGoal): number => {
    if (goal.target_value === 0) return 0
    return Math.round((goal.current_value / goal.target_value) * 100)
  }

  // Get goal status color
  const getGoalStatusColor = (goal: HabitGoal): string => {
    switch (goal.status) {
      case 'completed':
        return 'text-green-600 dark:text-green-400'
      case 'failed':
        return 'text-red-600 dark:text-red-400'
      default:
        const progress = getGoalProgress(goal)
        if (progress >= 80) return 'text-green-600 dark:text-green-400'
        if (progress >= 50) return 'text-yellow-600 dark:text-yellow-400'
        return 'text-gray-600 dark:text-gray-400'
    }
  }

  // Get goal status badge class
  const getGoalStatusBadgeClass = (goal: HabitGoal): string => {
    switch (goal.status) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'failed':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      default:
        const progress = getGoalProgress(goal)
        if (progress >= 80) return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
        if (progress >= 50) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
    }
  }

  // Get time remaining for goal
  const getTimeRemaining = (goal: HabitGoal): string => {
    const now = new Date()
    const endDate = new Date(goal.period_end)
    const diffTime = endDate.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays < 0) return 'Expired'
    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return '1 day left'
    return `${diffDays} days left`
  }

  // Generate next week/month goals automatically
  const generatePeriodicGoals = async () => {
    if (!user.value) return

    try {
      loading.value = true

      // Get all active habits
      const { data: activeHabits, error: habitsError } = await supabase
        .from('habits')
        .select('*')
        .eq('user_id', user.value.id)
        .eq('status', 'active')

      if (habitsError) throw habitsError

      const now = new Date()
      const promises: Promise<any>[] = []

      for (const habit of activeHabits || []) {
        // Generate weekly goals
        const weekStart = new Date(now)
        weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1) // Monday
        const weekEnd = new Date(weekStart)
        weekEnd.setDate(weekEnd.getDate() + 6) // Sunday

        // Generate monthly goals
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)

        // Check if goals already exist for these periods
        const { data: existingGoals } = await supabase
          .from('habit_goals')
          .select('*')
          .eq('habit_id', habit.id)
          .in('goal_type', ['weekly', 'monthly'])
          .gte('period_end', now.toISOString().split('T')[0])

        const hasWeeklyGoal = existingGoals?.some(g => 
          g.goal_type === 'weekly' && 
          g.period_start === weekStart.toISOString().split('T')[0]
        )

        const hasMonthlyGoal = existingGoals?.some(g => 
          g.goal_type === 'monthly' && 
          g.period_start === monthStart.toISOString().split('T')[0]
        )

        // Create weekly goal if needed
        if (!hasWeeklyGoal) {
          const weeklyTarget = habit.frequency === 'daily' ? habit.target_value * 7 : habit.target_value
          promises.push(
            createGoal({
              habit_id: habit.id,
              goal_type: 'weekly',
              target_value: weeklyTarget,
              period_start: weekStart.toISOString().split('T')[0],
              period_end: weekEnd.toISOString().split('T')[0]
            })
          )
        }

        // Create monthly goal if needed
        if (!hasMonthlyGoal) {
          const monthlyTarget = habit.frequency === 'daily' ? habit.target_value * 30 : 
                                habit.frequency === 'weekly' ? habit.target_value * 4 : habit.target_value
          promises.push(
            createGoal({
              habit_id: habit.id,
              goal_type: 'monthly',
              target_value: monthlyTarget,
              period_start: monthStart.toISOString().split('T')[0],
              period_end: monthEnd.toISOString().split('T')[0]
            })
          )
        }
      }

      await Promise.all(promises)
    } catch (err) {
      console.error('Error generating periodic goals:', err)
    } finally {
      loading.value = false
    }
  }

  // Computed getters
  const weeklyGoals = computed(() => goals.value.filter(g => g.goal_type === 'weekly'))
  const monthlyGoals = computed(() => goals.value.filter(g => g.goal_type === 'monthly'))
  
  const activeGoals = computed(() => goals.value.filter(g => g.status === 'active'))
  const completedGoals = computed(() => goals.value.filter(g => g.status === 'completed'))
  
  const weeklyProgress = computed(() => {
    const weekly = weeklyGoals.value
    if (weekly.length === 0) return 0
    const totalProgress = weekly.reduce((sum, goal) => sum + getGoalProgress(goal), 0)
    return Math.round(totalProgress / weekly.length)
  })

  const monthlyProgress = computed(() => {
    const monthly = monthlyGoals.value
    if (monthly.length === 0) return 0
    const totalProgress = monthly.reduce((sum, goal) => sum + getGoalProgress(goal), 0)
    return Math.round(totalProgress / monthly.length)
  })

  // Clear error
  const clearError = () => {
    error.value = null
  }

  return {
    // State
    goals: readonly(goals),
    loading: readonly(loading),
    error: readonly(error),

    // Computed
    weeklyGoals,
    monthlyGoals,
    activeGoals,
    completedGoals,
    weeklyProgress,
    monthlyProgress,

    // Actions
    fetchCurrentGoals,
    createGoal,
    updateGoal,
    deleteGoal,
    generatePeriodicGoals,
    clearError,

    // Utils
    getGoalsByType,
    getGoalProgress,
    getGoalStatusColor,
    getGoalStatusBadgeClass,
    getTimeRemaining
  }
}