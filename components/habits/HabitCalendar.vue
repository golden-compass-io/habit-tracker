<template>
  <div class="space-y-4">
    <!-- Calendar Header -->
    <div class="flex items-center justify-between">
      <button
        @click="previousMonth"
        class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
      >
        <ChevronLeftIcon class="w-5 h-5" />
      </button>
      
      <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">
        {{ format(currentMonth, 'MMMM yyyy') }}
      </h3>
      
      <button
        @click="nextMonth"
        class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
        :disabled="isCurrentMonth"
      >
        <ChevronRightIcon class="w-5 h-5" />
      </button>
    </div>

    <!-- Calendar Grid -->
    <div class="grid grid-cols-7 gap-1">
      <!-- Day Headers -->
      <div
        v-for="day in dayHeaders"
        :key="day"
        class="p-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400"
      >
        {{ day }}
      </div>

      <!-- Calendar Days -->
      <div
        v-for="day in calendarDays"
        :key="day.key"
        class="aspect-square p-1"
      >
        <div
          v-if="day.date"
          class="w-full h-full rounded-lg flex flex-col items-center justify-center text-sm cursor-pointer transition-all duration-200 relative group"
          :class="getDayClasses(day)"
          @click="selectDay(day)"
        >
          <!-- Day Number -->
          <span class="font-medium">{{ day.date.getDate() }}</span>
          
          <!-- Completion Indicator -->
          <div
            v-if="day.logEntry"
            class="absolute bottom-1 w-2 h-2 rounded-full"
            :class="getCompletionIndicator(day.logEntry)"
          ></div>

          <!-- Tooltip -->
          <div
            v-if="day.logEntry"
            class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 dark:bg-gray-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10"
          >
            {{ day.logEntry.value }} {{ habit.unit }}
            <div v-if="day.logEntry.notes" class="text-xs opacity-75">
              {{ truncate(day.logEntry.notes, 30) }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Legend -->
    <div class="flex items-center justify-center space-x-6 text-xs text-gray-500 dark:text-gray-400 mt-4">
      <div class="flex items-center space-x-2">
        <div class="w-3 h-3 rounded-full bg-green-500"></div>
        <span>Completed</span>
      </div>
      <div class="flex items-center space-x-2">
        <div class="w-3 h-3 rounded-full bg-yellow-500"></div>
        <span>Partial</span>
      </div>
      <div class="flex items-center space-x-2">
        <div class="w-3 h-3 rounded-full bg-gray-300 dark:bg-gray-600"></div>
        <span>Not completed</span>
      </div>
    </div>

    <!-- Quick Log Modal -->
    <HabitLogModal 
      v-if="showLogModal"
      :habit="habit"
      @close="showLogModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/vue/24/outline'
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isToday, 
  isFuture,
  addMonths,
  subMonths
} from 'date-fns'
import type { Habit } from '~/types/database'

interface Props {
  habitId: string
}

const props = defineProps<Props>()

const { habits, habitLogs } = useHabits()
const { truncate } = useUtils()

const currentMonth = ref(new Date())
const showLogModal = ref(false)

// Find the habit
const habit = computed(() => 
  habits.value.find(h => h.id === props.habitId)
)

// Check if current month is the actual current month
const isCurrentMonth = computed(() => {
  const now = new Date()
  return currentMonth.value.getFullYear() === now.getFullYear() && 
         currentMonth.value.getMonth() === now.getMonth()
})

// Day headers
const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// Calendar days structure
const calendarDays = computed(() => {
  const monthStart = startOfMonth(currentMonth.value)
  const monthEnd = endOfMonth(currentMonth.value)
  const calendarStart = startOfWeek(monthStart)
  const calendarEnd = endOfWeek(monthEnd)
  
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd })
  
  return days.map((day, index) => {
    const isCurrentMonthDay = isSameMonth(day, currentMonth.value)
    const logEntry = habitLogs.value.find(
      log => log.habit_id === props.habitId && log.date === format(day, 'yyyy-MM-dd')
    )
    
    return {
      key: `${index}-${format(day, 'yyyy-MM-dd')}`,
      date: isCurrentMonthDay ? day : null,
      logEntry,
      isToday: isToday(day),
      isFuture: isFuture(day),
      isCurrentMonth: isCurrentMonthDay
    }
  })
})

const getDayClasses = (day: any) => {
  const classes = ['border border-gray-200 dark:border-gray-700']
  
  if (day.isToday) {
    classes.push('ring-2 ring-indigo-500')
  }
  
  if (day.isFuture) {
    classes.push('text-gray-300 dark:text-gray-600 cursor-not-allowed')
  } else if (day.logEntry) {
    if (habit.value && day.logEntry.value >= habit.value.target_value) {
      classes.push('bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30')
    } else {
      classes.push('bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 hover:bg-yellow-100 dark:hover:bg-yellow-900/30')
    }
  } else {
    classes.push('hover:bg-gray-50 dark:hover:bg-gray-700')
  }
  
  return classes
}

const getCompletionIndicator = (logEntry: any) => {
  if (!habit.value) return 'bg-gray-300 dark:bg-gray-600'
  
  if (logEntry.value >= habit.value.target_value) {
    return 'bg-green-500'
  } else if (logEntry.value > 0) {
    return 'bg-yellow-500'
  }
  
  return 'bg-gray-300 dark:bg-gray-600'
}

const selectDay = (day: any) => {
  if (day.isFuture || !habit.value) return
  
  // Open log modal with pre-selected date
  showLogModal.value = true
}

const previousMonth = () => {
  currentMonth.value = subMonths(currentMonth.value, 1)
}

const nextMonth = () => {
  if (!isCurrentMonth.value) {
    currentMonth.value = addMonths(currentMonth.value, 1)
  }
}
</script>