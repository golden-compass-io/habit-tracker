export const useHabits = () => {
  const habitsStore = useHabitsStore()
  const achievementsStore = useAchievementsStore()

  const initializeHabits = async () => {
    await Promise.all([
      habitsStore.fetchCategories(),
      habitsStore.fetchHabits(),
      habitsStore.fetchHabitLogs()
    ])
  }

  const createHabit = async (habitData: any) => {
    const result = await habitsStore.createHabit(habitData)
    if (result.success) {
      // Check for achievements after creating a habit
      await achievementsStore.checkAndAwardAchievements()
    }
    return result
  }

  const updateHabit = async (habitId: string, updates: any) => {
    return await habitsStore.updateHabit(habitId, updates)
  }

  const deleteHabit = async (habitId: string) => {
    return await habitsStore.deleteHabit(habitId)
  }

  const logHabit = async (habitId: string, date?: string, value?: number, notes?: string) => {
    const result = await habitsStore.logHabit(habitId, date, value, notes)
    if (result.success) {
      // Check for achievements after logging a habit
      await achievementsStore.checkAndAwardAchievements(habitId)
    }
    return result
  }

  const deleteHabitLog = async (logId: string) => {
    return await habitsStore.deleteHabitLog(logId)
  }

  const getHabitWithStats = (habitId: string) => {
    const habit = habitsStore.habits.find(h => h.id === habitId)
    if (!habit) return null

    return {
      ...habit,
      currentStreak: habitsStore.getHabitStreak(habitId),
      completionRate: habitsStore.getHabitCompletionRate(habitId),
      isCompletedToday: habitsStore.isHabitCompletedToday(habitId),
      totalCompletions: habitsStore.getTotalCompletions(habitId)
    }
  }

  return {
    // State
    habits: readonly(toRef(habitsStore, 'habits')),
    categories: readonly(toRef(habitsStore, 'categories')),
    habitLogs: readonly(toRef(habitsStore, 'habitLogs')),
    loading: readonly(toRef(habitsStore, 'loading')),
    error: readonly(toRef(habitsStore, 'error')),
    selectedHabit: readonly(toRef(habitsStore, 'selectedHabit')),
    selectedTemplate: readonly(toRef(habitsStore, 'selectedTemplate')),
    isFormOpen: readonly(toRef(habitsStore, 'isFormOpen')),

    // Getters
    activeHabits: computed(() => habitsStore.activeHabits),
    pausedHabits: computed(() => habitsStore.pausedHabits),
    archivedHabits: computed(() => habitsStore.archivedHabits),
    habitsByCategory: computed(() => habitsStore.habitsByCategory),
    todaysLogs: computed(() => habitsStore.todaysLogs),

    // Actions
    initializeHabits,
    createHabit,
    updateHabit,
    deleteHabit,
    logHabit,
    deleteHabitLog,
    getHabitWithStats,
    openForm: habitsStore.openForm,
    closeForm: habitsStore.closeForm,
    clearError: habitsStore.clearError,

    // Utility functions
    getHabitStreak: habitsStore.getHabitStreak,
    getHabitCompletionRate: habitsStore.getHabitCompletionRate,
    isHabitCompletedToday: habitsStore.isHabitCompletedToday,
    getTotalCompletions: habitsStore.getTotalCompletions
  }
}