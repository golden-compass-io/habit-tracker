<template>
  <div>
    <div class="flex items-center justify-between mb-8">
      <div>
        <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Progress Overview
        </h2>
        <p class="text-gray-600 dark:text-gray-400">
          Track your progress across all habits
        </p>
      </div>

      <!-- Time Range Selector -->
      <div class="flex items-center space-x-2">
        <button
          v-for="range in timeRanges"
          :key="range.key"
          @click="selectedRange = range.key"
          class="px-4 py-2 text-sm rounded-lg transition-colors duration-200"
          :class="selectedRange === range.key
            ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400'
            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'"
        >
          {{ range.label }}
        </button>
      </div>
    </div>

    <!-- Overall Stats -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
      <div class="card p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Total Habits</p>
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
            <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Avg. Completion</p>
            <p class="text-2xl font-bold text-gray-900 dark:text-gray-100">
              <AnimatedCounter :value="averageCompletion">%</AnimatedCounter>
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
              <AnimatedCounter :value="bestOverallStreak"/>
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
            <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Total habits</p>
            <p class="text-2xl font-bold text-gray-900 dark:text-gray-100">
              <AnimatedCounter :value="totalHabits"/>
            </p>
          </div>
          <div class="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
            <ChartBarIcon class="w-5 h-5 text-purple-600 dark:text-purple-400" />
          </div>
        </div>
      </div>
    </div>

    <!-- Charts Section -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      <!-- Overall Progress Chart -->
      <div class="card p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Overall Progress
        </h3>
        <OverallProgressChart :time-range="selectedRange" />
      </div>

      <!-- Completion Rate by Category -->
      <div class="card p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Progress by Category
        </h3>
        <CategoryProgressChart :time-range="selectedRange" />
      </div>
    </div>

    <!-- Habit Progress Grid -->
    <div class="card p-6">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Individual Habit Progress
        </h3>

        <!-- Sort Options -->
        <select
          v-model="sortBy"
          class="input-field w-auto"
        >
          <option value="streak">Sort by Streak</option>
          <option value="completion">Sort by Completion Rate</option>
          <option value="name">Sort by Name</option>
          <option value="recent">Sort by Recent Activity</option>
        </select>
      </div>

      <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="i in 6" :key="i" class="animate-pulse">
          <div class="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
        </div>
      </div>

      <div v-else-if="sortedHabits.length === 0" class="text-center py-12">
        <CalendarDaysIcon class="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
          No active habits
        </h3>
        <p class="text-gray-500 dark:text-gray-400 mb-6">
          Create your first habit to see progress data
        </p>
        <NuxtLink to="/habits/habits" class="btn-primary">
          View Habits
        </NuxtLink>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="habit in sortedHabits"
          :key="habit.id"
          class="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow duration-200"
        >
          <div class="flex items-start justify-between mb-3">
            <div class="flex-1 min-w-0">
              <h4 class="font-medium text-gray-900 dark:text-gray-100 truncate">
                {{ habit.title }}
              </h4>
              <p v-if="habit.category" class="text-sm text-gray-500 dark:text-gray-400 flex items-center mt-1">
                <span
                  class="w-2 h-2 rounded-full mr-2"
                  :style="{ backgroundColor: habit.category.color }"
                ></span>
                {{ habit.category.name }}
              </p>
            </div>
            <StreakBadge :streak="getHabitStreak(habit.id)" size="sm" />
          </div>

          <!-- Progress Metrics -->
          <div class="grid grid-cols-2 gap-3 mb-3">
            <div class="text-center p-2 bg-gray-50 dark:bg-gray-700/50 rounded">
              <div class="text-lg font-bold text-gray-900 dark:text-gray-100">
                {{ getHabitStreak(habit.id) }}
              </div>
              <div class="text-xs text-gray-500 dark:text-gray-400">Streak</div>
            </div>
            <div class="text-center p-2 bg-gray-50 dark:bg-gray-700/50 rounded">
              <div class="text-lg font-bold text-gray-900 dark:text-gray-100">
                {{ getHabitCompletionRate(habit.id, getRangeDays(selectedRange)) }}%
              </div>
              <div class="text-xs text-gray-500 dark:text-gray-400">Success</div>
            </div>
          </div>

          <!-- Mini Progress Bar -->
          <div class="mb-3">
            <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
              <span>Progress</span>
              <span>{{ getHabitCompletionRate(habit.id, getRangeDays(selectedRange)) }}%</span>
            </div>
            <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                class="h-2 rounded-full transition-all duration-300"
                :class="getProgressBarColor(getHabitCompletionRate(habit.id, getRangeDays(selectedRange)))"
                :style="{ width: `${getHabitCompletionRate(habit.id, getRangeDays(selectedRange))}%` }"
              ></div>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex justify-between items-center">
            <div class="flex space-x-2">
              <button
                @click="viewHabitDetails(habit.id)"
                class="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 text-sm font-medium"
              >
                View Details
              </button>
              <button
                @click="editHabit(habit)"
                class="text-gray-600 dark:text-gray-400 hover:text-gray-500 text-sm font-medium"
              >
                Edit
              </button>
            </div>

            <button
              v-if="!isHabitCompletedToday(habit.id)"
              @click="quickComplete(habit.id)"
              class="w-8 h-8 rounded-full border-2 border-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 flex items-center justify-center transition-colors duration-200"
              :title="'Mark ' + habit.title + ' as complete'"
            >
              <PlusIcon class="w-4 h-4 text-green-600 dark:text-green-400" />
            </button>

            <div
              v-else
              class="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center"
              :title="habit.title + ' completed today'"
            >
              <CheckIcon class="w-4 h-4 text-white" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  CalendarDaysIcon,
  CheckCircleIcon,
  FireIcon,
  ChartBarIcon,
  CheckIcon,
  PlusIcon
} from '@heroicons/vue/24/outline'
import { useHabits } from '../composables/useHabits'
import OverallProgressChart from '../components/charts/OverallProgressChart.vue'
import CategoryProgressChart from '../components/charts/CategoryProgressChart.vue'
import StreakBadge from '../components/habits/StreakBadge.vue'
import AnimatedCounter from "../components/ui/AnimatedCounter.vue";


definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

const {
  activeHabits,
  habitLogs,
  loading,
  initializeHabits,
  getHabitStreak,
  getHabitCompletionRate,
  isHabitCompletedToday,
  logHabit,
  openForm
} = useHabits()

const selectedRange = ref<'7d' | '30d' | '90d'>('30d')
const sortBy = ref<'streak' | 'completion' | 'name' | 'recent'>('streak')

const timeRanges = [
  { key: '7d' as const, label: '7 Days', days: 7 },
  { key: '30d' as const, label: '30 Days', days: 30 },
  { key: '90d' as const, label: '90 Days', days: 90 }
]

// Initialize data
onMounted(async () => {
  await initializeHabits()
})

// Computed stats
const averageCompletion = computed(() => {
  if (activeHabits.value.length === 0) return 0
  const total = activeHabits.value.reduce((sum, habit) =>
    sum + getHabitCompletionRate(habit.id, getRangeDays(selectedRange.value)), 0
  )
  return Math.round(total / activeHabits.value.length)
})

const bestOverallStreak = computed(() => {
  if (activeHabits.value.length === 0) return 0
  return Math.max(...activeHabits.value.map(habit => getHabitStreak(habit.id)))
})

const totalHabits = computed(() => habitLogs.value.length)

const sortedHabits = computed(() => {
  const rangeDays = getRangeDays(selectedRange.value)

  return [...activeHabits.value].sort((a, b) => {
    switch (sortBy.value) {
      case 'streak':
        return getHabitStreak(b.id) - getHabitStreak(a.id)
      case 'completion':
        return getHabitCompletionRate(b.id, rangeDays) - getHabitCompletionRate(a.id, rangeDays)
      case 'name':
        return a.title.localeCompare(b.title)
      case 'recent':
        // Sort by most recent log entry
        const aLog = habitLogs.value.filter(log => log.habit_id === a.id).sort((x, y) =>
          new Date(y.date).getTime() - new Date(x.date).getTime()
        )[0]
        const bLog = habitLogs.value.filter(log => log.habit_id === b.id).sort((x, y) =>
          new Date(y.date).getTime() - new Date(x.date).getTime()
        )[0]

        if (!aLog && !bLog) return 0
        if (!aLog) return 1
        if (!bLog) return -1

        return new Date(bLog.date).getTime() - new Date(aLog.date).getTime()
      default:
        return 0
    }
  })
})

// Helper functions
const getRangeDays = (range: string) => {
  const rangeObj = timeRanges.find(r => r.key === range)
  return rangeObj?.days || 30
}

const getProgressBarColor = (percentage: number) => {
  if (percentage >= 80) return 'bg-green-500'
  if (percentage >= 60) return 'bg-yellow-500'
  if (percentage >= 40) return 'bg-orange-500'
  return 'bg-red-500'
}

const viewHabitDetails = (habitId: string) => {
  navigateTo(`/habits/${habitId}`)
}

const quickComplete = async (habitId: string) => {
  await logHabit(habitId)
}

const editHabit = (habit: any) => {
  openForm(habit)
}
</script>
