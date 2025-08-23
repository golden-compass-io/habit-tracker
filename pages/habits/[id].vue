<template>
  <div v-if="loading" class="animate-pulse">
    <div class="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
    <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-8"></div>
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-2 space-y-6">
        <div class="card p-6">
          <div class="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      </div>
      <div class="space-y-6">
        <div class="card p-6">
          <div class="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      </div>
    </div>
  </div>

  <div v-else-if="!habit" class="text-center py-12">
    <ExclamationTriangleIcon class="w-16 h-16 text-gray-400 mx-auto mb-4" />
    <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
      Habit not found
    </h3>
    <p class="text-gray-500 dark:text-gray-400 mb-6">
      The habit you're looking for doesn't exist or has been deleted.
    </p>
    <NuxtLink to="/habits" class="btn-primary">
      Back to Habits
    </NuxtLink>
  </div>

  <div v-else>
    <!-- Header -->
    <div class="flex items-start justify-between mb-8">
      <div class="flex-1 min-w-0">
        <nav class="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400 mb-4">
          <NuxtLink to="/habits" class="hover:text-gray-700 dark:hover:text-gray-300">
            Habits
          </NuxtLink>
          <ChevronRightIcon class="w-4 h-4" />
          <span class="text-gray-900 dark:text-gray-100">{{ habit.title }}</span>
        </nav>

        <div class="flex items-start space-x-4">
          <div class="flex-1">
            <h1 class="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              {{ habit.title }}
            </h1>
            <p v-if="habit.description" class="text-gray-600 dark:text-gray-400 text-lg mb-4">
              {{ habit.description }}
            </p>
            <div class="flex items-center space-x-4">
              <div v-if="habit.category" class="flex items-center text-sm text-gray-500 dark:text-gray-400">
                <span
                  class="w-3 h-3 rounded-full mr-2"
                  :style="{ backgroundColor: habit.category.color }"
                ></span>
                {{ habit.category.name }}
              </div>
              <div class="flex items-center text-sm text-gray-500 dark:text-gray-400">
                <CalendarIcon class="w-4 h-4 mr-1" />
                <span class="capitalize">{{ habit.frequency }}</span>
              </div>
              <div class="flex items-center text-sm text-gray-500 dark:text-gray-400">
                <FlagIcon class="w-4 h-4 mr-1" />
                {{ habit.target_value }} {{ habit.unit }}
              </div>
            </div>
          </div>

          <!-- Current Streak -->
          <div class="text-center">
            <div class="text-4xl font-bold text-indigo-600 dark:text-indigo-400 mb-1">
              {{ currentStreak }}
            </div>
            <div class="text-sm text-gray-500 dark:text-gray-400">
              Day{{ currentStreak !== 1 ? 's' : '' }} Streak
            </div>
            <StreakBadge :streak="currentStreak" size="lg" class="mt-2" />
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex items-center space-x-3 ml-6">
        <button
          v-if="habit.status === 'active'"
          @click="quickLog"
          class="btn-primary flex items-center space-x-2"
          :disabled="isCompletedToday"
        >
          <CheckIcon v-if="isCompletedToday" class="w-5 h-5" />
          <PlusIcon v-else class="w-5 h-5" />
          <span>{{ isCompletedToday ? 'Completed' : 'Mark Complete' }}</span>
        </button>

        <HabitMenu :habit="habit" />
      </div>
    </div>

    <!-- Stats Overview -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <div class="card p-6 text-center">
        <div class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
          {{ currentStreak }}
        </div>
        <div class="text-sm text-gray-500 dark:text-gray-400">Current Streak</div>
      </div>

      <div class="card p-6 text-center">
        <div class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
          {{ longestStreak }}
        </div>
        <div class="text-sm text-gray-500 dark:text-gray-400">Longest Streak</div>
      </div>

      <div class="card p-6 text-center">
        <div class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
          {{ completionRate }}%
        </div>
        <div class="text-sm text-gray-500 dark:text-gray-400">Success Rate</div>
      </div>

      <div class="card p-6 text-center">
        <div class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
          {{ totalCompletions }}
        </div>
        <div class="text-sm text-gray-500 dark:text-gray-400">Total Completed</div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Calendar & Progress -->
      <div class="lg:col-span-2 space-y-6">
        <!-- Progress Chart -->
        <div class="card p-6">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Progress Over Time
          </h3>
          <HabitProgressChart :habit-id="habit.id" />
        </div>

        <!-- Calendar View -->
        <div class="card p-6">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Calendar View
          </h3>
          <HabitCalendar :habit-id="habit.id" />
        </div>
      </div>

      <!-- Sidebar -->
      <div class="space-y-6">
        <!-- Quick Actions -->
        <div class="card p-6">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Quick Actions
          </h3>
          <div class="space-y-3">
            <button
              v-if="habit.status === 'active'"
              @click="quickLog"
              class="w-full btn-primary"
              :disabled="isCompletedToday"
            >
              {{ isCompletedToday ? '✓ Completed Today' : 'Mark as Complete' }}
            </button>

            <button
              @click="openLogModal"
              class="w-full btn-secondary"
            >
              Add Custom Entry
            </button>

            <button
              @click="openForm(habit)"
              class="w-full btn-secondary"
            >
              Edit Habit
            </button>
          </div>
        </div>

        <!-- Recent Logs -->
        <div class="card p-6">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Recent Entries
          </h3>
          <div class="space-y-3 max-h-64 overflow-y-auto">
            <div
              v-for="log in recentLogs"
              :key="log.id"
              class="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0"
            >
              <div>
                <div class="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {{ formatRelativeDate(log.date) }}
                </div>
                <div v-if="log.notes" class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {{ log.notes }}
                </div>
              </div>
              <div class="text-sm text-gray-600 dark:text-gray-400">
                {{ log.value }} {{ habit.unit }}
              </div>
            </div>

            <div v-if="recentLogs.length === 0" class="text-center py-4 text-gray-500 dark:text-gray-400">
              No entries yet
            </div>
          </div>
        </div>

        <!-- Habit Details -->
        <div class="card p-6">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Details
          </h3>
          <div class="space-y-3 text-sm">
            <div class="flex justify-between">
              <span class="text-gray-500 dark:text-gray-400">Status</span>
              <span
                class="px-2 py-1 rounded-full text-xs font-medium"
                :class="getStatusClasses(habit.status)"
              >
                {{ habit.status }}
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-500 dark:text-gray-400">Created</span>
              <span class="text-gray-900 dark:text-gray-100">
                {{ formatDate(habit.created_at, 'MMM dd, yyyy') }}
              </span>
            </div>
            <div v-if="habit.reminder_time" class="flex justify-between">
              <span class="text-gray-500 dark:text-gray-400">Reminder</span>
              <span class="text-gray-900 dark:text-gray-100">
                {{ formatTime(habit.reminder_time) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <HabitLogModal
      v-if="showLogModal"
      :habit="habit"
      @close="showLogModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import {
  ChevronRightIcon,
  CalendarIcon,
  CheckIcon,
  PlusIcon,
  ExclamationTriangleIcon,
  FlagIcon
} from '@heroicons/vue/24/outline'

import HabitMenu from '../../components/habits/HabitMenu.vue'
import HabitLogModal from '../../components/habits/HabitLogModal.vue'
import HabitCalendar from '../../components/habits/HabitCalendar.vue'
import HabitProgressChart from '../../components/habits/HabitProgressChart.vue'
import StreakBadge from '../../components/habits/StreakBadge.vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

const route = useRoute()
const habitId = route.params.id as string

const {
  habits,
  habitLogs,
  loading,
  initializeHabits,
  getHabitStreak,
  getHabitCompletionRate,
  isHabitCompletedToday,
  getTotalCompletions,
  logHabit,
  openForm
} = useHabits()

const { formatDate, formatRelativeDate, formatTime } = useUtils()

const showLogModal = ref(false)

// Find the specific habit
const habit = computed(() =>
  habits.value.find(h => h.id === habitId)
)

// Habit-specific stats
const currentStreak = computed(() =>
  habit.value ? getHabitStreak(habit.value.id) : 0
)

const completionRate = computed(() =>
  habit.value ? getHabitCompletionRate(habit.value.id) : 0
)

const totalCompletions = computed(() =>
  habit.value ? getTotalCompletions(habit.value.id) : 0
)

const isCompletedToday = computed(() =>
  habit.value ? isHabitCompletedToday(habit.value.id) : false
)

// Calculate longest streak
const longestStreak = computed(() => {
  if (!habit.value) return 0

  const logs = habitLogs.value
    .filter(log => log.habit_id === habit.value.id)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  let maxStreak = 0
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

  return Math.max(maxStreak, currentStreakCalc)
})

// Recent logs for this habit
const recentLogs = computed(() =>
  habitLogs.value
    .filter(log => log.habit_id === habitId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10)
)

const getStatusClasses = (status: string) => {
  const classes = {
    active: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400',
    paused: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400',
    archived: 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-400'
  }
  return classes[status as keyof typeof classes] || classes.active
}

const quickLog = async () => {
  if (!habit.value || isCompletedToday.value) return
  await logHabit(habit.value.id)
}

const openLogModal = () => {
  showLogModal.value = true
}

// Initialize data
onMounted(async () => {
  await initializeHabits()
})

// Set page title
useHead({
  title: computed(() => habit.value ? `${habit.value.title} - Habit Tracker` : 'Habit Details - Habit Tracker')
})
</script>
