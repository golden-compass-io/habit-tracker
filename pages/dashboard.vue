<template>
  <PullToRefresh @refresh="refreshData">
    <div>
    <div class="mb-8">
      <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
        Good {{ getGreeting() }}, {{ getUserFirstName() }}! 👋
      </h2>
      <p class="text-gray-600 dark:text-gray-400">
        Here's how your habits are going today
      </p>
    </div>

    <!-- Stats Overview -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div class="card p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Active Habits</p>
            <p class="text-2xl font-bold text-gray-900 dark:text-gray-100">
              <AnimatedCounter :value="activeHabits.length"/>
            </p>
          </div>
          <div class="w-10 h-10 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center">
            <CalendarDaysIcon class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
        </div>
      </div>

      <div class="card p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Completed Today</p>
            <p class="text-2xl font-bold text-gray-900 dark:text-gray-100">
              <AnimatedCounter :value="todaysCompletions"/>
            </p>
          </div>
          <div class="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
            <CheckCircleIcon class="w-5 h-5 text-green-600 dark:text-green-400" />
          </div>
        </div>
      </div>

      <div class="card p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Best Streak</p>
            <p class="text-2xl font-bold text-gray-900 dark:text-gray-100">
              <AnimatedCounter :value="bestStreak"/>
            </p>
          </div>
          <div class="w-10 h-10 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
            <FireIcon class="w-5 h-5 text-orange-600 dark:text-orange-400" />
          </div>
        </div>
      </div>

      <div class="card p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Completion Rate</p>
            <p class="text-2xl font-bold text-gray-900 dark:text-gray-100">
              <AnimatedCounter :value="completionRate">%</AnimatedCounter>
            </p>
          </div>
          <div class="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
            <ChartBarIcon class="w-5 h-5 text-purple-600 dark:text-purple-400" />
          </div>
        </div>
      </div>
    </div>

    <!-- Pending Habits Alert -->
    <div v-if="pendingHabits.length > 0" class="card p-4 mb-6 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
            <span class="text-sm font-bold text-white">{{ pendingHabits.length }}</span>
          </div>
          <div>
            <h3 class="font-medium text-yellow-800 dark:text-yellow-300">
              Pending Habits Today
            </h3>
            <p class="text-xs text-yellow-700 dark:text-yellow-400">
              {{ pendingHabits.map(h => h.title).join(', ') }}
            </p>
          </div>
        </div>
        <button
          @click="showAllHabits = !showAllHabits"
          class="text-yellow-600 dark:text-yellow-400 hover:text-yellow-700 text-sm font-medium"
        >
          {{ showAllHabits ? 'Hide' : 'Show All' }}
        </button>
      </div>
    </div>

    <!-- Today's Habits -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <!-- Habits List -->
      <div class="card p-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Today's Habits</h3>
          <button
            @click="openHabitForm"
            class="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 text-sm font-medium"
          >
            Add Habit
          </button>
        </div>

        <div v-if="loading" class="space-y-3">
          <div v-for="i in 3" :key="i" class="animate-pulse">
            <div class="h-16 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
          </div>
        </div>

        <div v-else-if="activeHabits.length === 0" class="text-center py-8">
          <CalendarDaysIcon class="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p class="text-gray-500 dark:text-gray-400 mb-4">No habits yet</p>
          <button @click="openHabitForm" class="btn-primary">
            Create Your First Habit
          </button>
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="habit in (showAllHabits ? activeHabits : pendingHabits.length > 0 ? pendingHabits : activeHabits)"
            :key="habit.id"
            class="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200"
          >
            <div class="flex items-center space-x-3">
              <button
                @click="toggleHabitCompletion(habit)"
                class="w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200"
                :class="isHabitCompletedToday(habit.id)
                  ? 'bg-green-500 border-green-500 text-white'
                  : 'border-gray-300 dark:border-gray-600 hover:border-green-400'"
              >
                <CheckIcon v-if="isHabitCompletedToday(habit.id)" class="w-4 h-4" />
              </button>

              <div class="flex-1">
                <div class="flex items-center space-x-2">
                  <h4 class="font-medium text-gray-900 dark:text-gray-100">
                    {{ habit.title }}
                  </h4>
                  <div v-if="habit.category"
                    class="w-2 h-2 rounded-full"
                    :style="{ backgroundColor: habit.category.color }"
                  ></div>
                </div>
                <div class="flex items-center space-x-4 mt-1">
                  <p v-if="habit.category" class="text-xs text-gray-500 dark:text-gray-400">
                    {{ habit.category.name }}
                  </p>
                  <span class="text-xs text-gray-400">•</span>
                  <p class="text-xs text-gray-500 dark:text-gray-400">
                    {{ habit.target_value }} {{ habit.unit }}
                  </p>
                  <span v-if="habit.reminder_time" class="text-xs text-gray-400">•</span>
                  <p v-if="habit.reminder_time" class="text-xs text-gray-500 dark:text-gray-400">
                    {{ formatTime(habit.reminder_time) }}
                  </p>
                </div>
              </div>
            </div>

            <div class="flex items-center space-x-3">
              <div class="text-right">
                <p class="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {{ getHabitCompletionRate(habit.id, 7) }}%
                </p>
                <p class="text-xs text-gray-500 dark:text-gray-400">7d rate</p>
              </div>
              <StreakBadge :streak="getHabitStreak(habit.id)" size="sm" />
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Achievements -->
      <div class="card p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Recent Achievements</h3>

        <div v-if="recentAchievements.length === 0" class="text-center py-8">
          <TrophyIcon class="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p class="text-gray-500 dark:text-gray-400">
            Complete habits to earn your first achievement!
          </p>
        </div>

        <div v-else class="space-y-4">
          <div
            v-for="achievement in recentAchievements"
            :key="achievement.id"
            class="flex items-center space-x-3 p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800"
          >
            <div class="flex-shrink-0">
              <div class="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center">
                <span class="text-lg">🏆</span>
              </div>
            </div>
            <div class="flex-1">
              <h4 class="font-medium text-gray-900 dark:text-gray-100">
                {{ achievement.achievement.name }}
              </h4>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                {{ formatRelativeDate(achievement.earned_at) }}
              </p>
            </div>
          </div>
        </div>

        <div class="mt-4 text-center">
          <NuxtLink
            to="/achievements"
            class="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 text-sm font-medium"
          >
            View All Achievements
          </NuxtLink>
        </div>
      </div>
    </div>
    </div>
  </PullToRefresh>
</template>

<script setup lang="ts">
import {
  CalendarDaysIcon,
  CheckCircleIcon,
  FireIcon,
  ChartBarIcon,
  TrophyIcon,
  CheckIcon
} from '@heroicons/vue/24/outline'
import AnimatedCounter from "../components/ui/AnimatedCounter.vue";
import PullToRefresh from "../components/mobile/PullToRefresh.vue";
import StreakBadge from "../components/habits/StreakBadge.vue";

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

const { user } = useAuth()
const {
  activeHabits,
  habitLogs,
  loading,
  initializeHabits,
  getHabitStreak,
  getHabitCompletionRate,
  isHabitCompletedToday,
  logHabit,
  deleteHabitLog,
  openForm: openHabitForm,
  todaysLogs
} = useHabits()

const achievementsStore = useAchievementsStore()
const { formatRelativeDate, formatTime } = useUtils()

const showAllHabits = ref(false)

// Initialize data
onMounted(async () => {
  await initializeHabits()
  await achievementsStore.fetchAchievements()
  await achievementsStore.fetchUserAchievements()

  // Debug logs
  console.log('After init - Active habits:', activeHabits.value)
  console.log('After init - Habit logs:', habitLogs.value)
  console.log('After init - Today logs:', todaysLogs.value)
})

// Computed stats
const todaysCompletions = computed(() => {
  console.log('Today logs:', todaysLogs.value)
  return todaysLogs.value.length
})

const bestStreak = computed(() => {
  console.log('Active habits for streak:', activeHabits.value.length)
  if (activeHabits.value.length === 0) return 0
  const streaks = activeHabits.value.map(habit => getHabitStreak(habit.id))
  console.log('All streaks:', streaks)
  return Math.max(...streaks)
})

const completionRate = computed(() => {
  console.log('Completion rate calc - habits:', activeHabits.value.length, 'completed:', todaysCompletions.value)
  if (activeHabits.value.length === 0) return 0
  const totalPossible = activeHabits.value.length
  const completed = todaysCompletions.value
  return Math.round((completed / totalPossible) * 100)
})

const recentAchievements = computed(() => {
  return achievementsStore.userAchievements.slice(0, 3)
})

// Additional stats for enhanced dashboard
const weeklyCompletionRate = computed(() => {
  if (activeHabits.value.length === 0) return 0
  const totalWeeklyCompletions = activeHabits.value.reduce((sum, habit) =>
    sum + getHabitCompletionRate(habit.id, 7), 0
  )
  return Math.round(totalWeeklyCompletions / activeHabits.value.length)
})

const longestStreak = computed(() => {
  if (activeHabits.value.length === 0) return 0
  let maxStreak = 0

  for (const habit of activeHabits.value) {
    const logs = habitLogs.value
      .filter(log => log.habit_id === habit.id)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    let currentStreakCalc = 0
    let prevDate: Date | null = null

    for (const log of logs) {
      const logDate = new Date(log.date)

      if (prevDate) {
        const dayDiff = Math.abs(logDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
        if (dayDiff === 1) {
          currentStreakCalc++
        } else {
          maxStreak = Math.max(maxStreak, currentStreakCalc)
          currentStreakCalc = 1
        }
      } else {
        currentStreakCalc = 1
      }

      prevDate = logDate
    }

    maxStreak = Math.max(maxStreak, currentStreakCalc)
  }

  return maxStreak
})

const totalEntries = computed(() => habitLogs.value.length)

const pendingHabits = computed(() => {
  return activeHabits.value.filter(habit => !isHabitCompletedToday(habit.id))
})

// Helper functions
const getGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 12) return 'morning'
  if (hour < 18) return 'afternoon'
  return 'evening'
}

const getUserFirstName = () => {
  const email = user.value?.email || 'there'
  return email.split('@')[0]
}

const refreshData = async () => {
  await Promise.all([
    initializeHabits(),
    achievementsStore.fetchAchievements(),
    achievementsStore.fetchUserAchievements()
  ])
}

const toggleHabitCompletion = async (habit: any) => {
  const isCompleted = isHabitCompletedToday(habit.id)

  if (isCompleted) {
    // Find today's log and delete it
    const todayLog = todaysLogs.value.find(log => log.habit_id === habit.id)
    if (todayLog) {
      await deleteHabitLog(todayLog.id)
    }
  } else {
    // Log the habit as completed
    await logHabit(habit.id)
  }
}
</script>
