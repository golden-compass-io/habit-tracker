<template>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <NuxtLink 
      v-for="(habit, index) in habits"
      :key="habit.id"
      :to="`/habits/${habit.id}`" 
      class="block"
    >
      <SwipeableCard
        :show-hint="index === 0 && habits.length > 0"
        @left-action="() => toggleHabitCompletion(habit)"
        @right-action="() => openHabitMenu(habit)"
        class="card card-hover relative overflow-hidden group cursor-pointer"
      >
      <div class="p-6">
      <!-- Category Color Bar -->
      <div
        v-if="habit.category"
        class="absolute top-0 left-0 right-0 h-1 opacity-80"
        :style="{ backgroundColor: habit.category.color }"
      ></div>

      <!-- Header -->
      <div class="flex items-start justify-between mb-4">
        <div class="flex-1 min-w-0">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-200">
            {{ habit.title }}
          </h3>
          <p v-if="habit.category" class="text-sm text-gray-500 dark:text-gray-400 flex items-center mt-1">
            <span 
              class="w-2 h-2 rounded-full mr-2"
              :style="{ backgroundColor: habit.category.color }"
            ></span>
            {{ habit.category.name }}
          </p>
        </div>
        
        <!-- Menu Button -->
        <HabitMenu :habit="habit" />
      </div>

      <!-- Description -->
      <p v-if="habit.description" class="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
        {{ habit.description }}
      </p>

      <!-- Stats -->
      <div class="grid grid-cols-2 gap-4 mb-4">
        <div class="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <div class="text-lg font-bold text-gray-900 dark:text-gray-100">
            {{ getHabitStreak(habit.id) }}
          </div>
          <div class="text-xs text-gray-500 dark:text-gray-400">Current Streak</div>
        </div>
        
        <div class="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <div class="text-lg font-bold text-gray-900 dark:text-gray-100">
            {{ getHabitCompletionRate(habit.id) }}%
          </div>
          <div class="text-xs text-gray-500 dark:text-gray-400">Success Rate</div>
        </div>
      </div>

      <!-- Target & Frequency -->
      <div class="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 mb-4">
        <span>{{ habit.target_value }} {{ habit.unit }}</span>
        <span class="capitalize">{{ habit.frequency }}</span>
      </div>

      <!-- Action Section -->
      <div class="flex items-center justify-between">
        <!-- Streak Badge -->
        <StreakBadge :streak="getHabitStreak(habit.id)" />
        
        <!-- Quick Complete Button -->
        <button
          v-if="habit.status === 'active'"
          @click.stop="toggleHabitCompletion(habit)"
          class="w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-200 hover:scale-105"
          :class="isHabitCompletedToday(habit.id) 
            ? 'bg-green-500 border-green-500 text-white shadow-lg shadow-green-500/25' 
            : 'border-gray-300 dark:border-gray-600 hover:border-green-400 hover:bg-green-50 dark:hover:bg-green-900/20'"
          :title="isHabitCompletedToday(habit.id) ? 'Mark as incomplete' : 'Mark as complete'"
        >
          <CheckIcon v-if="isHabitCompletedToday(habit.id)" class="w-5 h-5" />
          <PlusIcon v-else class="w-5 h-5" />
        </button>

        <!-- Status Badge -->
        <span
          v-else
          class="px-2 py-1 text-xs font-medium rounded-full"
          :class="getStatusClasses(habit.status)"
        >
          {{ habit.status }}
        </span>
      </div>

      <!-- Reminder Time -->
      <div v-if="habit.reminder_time" class="mt-3 flex items-center text-xs text-gray-500 dark:text-gray-400">
        <ClockIcon class="w-3 h-3 mr-1" />
        <span>{{ formatTime(habit.reminder_time) }}</span>
      </div>
      </div>
      </SwipeableCard>
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
import { CheckIcon, PlusIcon, ClockIcon } from '@heroicons/vue/24/outline'
import type { Habit } from '../../types/database'
import { useHabits } from '../../composables/useHabits'
import { useUtils } from '../../composables/useUtils'
import SwipeableCard from '../mobile/SwipeableCard.vue'
import HabitMenu from './HabitMenu.vue'
import StreakBadge from './StreakBadge.vue'

interface Props {
  habits: Habit[]
}

defineProps<Props>()

const { 
  getHabitStreak, 
  getHabitCompletionRate, 
  isHabitCompletedToday, 
  logHabit, 
  deleteHabitLog, 
  todaysLogs 
} = useHabits()

const { formatTime } = useUtils()

const toggleHabitCompletion = async (habit: Habit) => {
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

const openHabitMenu = (habit: Habit) => {
  // For mobile, open a bottom sheet or modal with habit actions
  // For now, we'll navigate to the habit details page
  navigateTo(`/habits/${habit.id}`)
}

const getStatusClasses = (status: string) => {
  const classes = {
    active: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400',
    paused: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400',
    archived: 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-400'
  }
  return classes[status as keyof typeof classes] || classes.active
}
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>