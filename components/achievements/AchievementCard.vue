<template>
  <div
    class="card p-6 text-center transition-all duration-300 relative overflow-hidden group"
    :class="earned ? 'bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-yellow-200 dark:border-yellow-800' : 'hover:shadow-md'"
  >
    <!-- Earned Indicator -->
    <div
      v-if="earned"
      class="absolute top-3 right-3 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center animate-pulse"
    >
      <CheckIcon class="w-4 h-4 text-white" />
    </div>

    <!-- Achievement Icon -->
    <div class="relative mb-4">
      <div
        class="w-16 h-16 mx-auto rounded-full flex items-center justify-center text-2xl transition-all duration-300 group-hover:scale-110"
        :class="getBadgeClasses()"
      >
        <component :is="getAchievementIcon()" class="w-8 h-8" />
      </div>
      
      <!-- Glow effect for earned achievements -->
      <div
        v-if="earned"
        class="absolute inset-0 w-16 h-16 mx-auto rounded-full animate-streak-glow"
        :class="getBadgeClasses()"
      ></div>
    </div>

    <!-- Achievement Details -->
    <div class="space-y-2">
      <h3 
        class="font-semibold text-gray-900 dark:text-gray-100 transition-colors duration-200"
        :class="earned ? 'text-yellow-800 dark:text-yellow-200' : ''"
      >
        {{ achievement.name }}
      </h3>
      
      <p class="text-sm text-gray-600 dark:text-gray-400">
        {{ achievement.description }}
      </p>

      <!-- Progress Indicator for Unearned -->
      <div v-if="!earned && progressInfo" class="mt-3">
        <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
          <span>Progress</span>
          <span>{{ progressInfo.current }}/{{ progressInfo.target }}</span>
        </div>
        <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            class="h-2 rounded-full transition-all duration-300"
            :class="getProgressBarColor(progressInfo.percentage)"
            :style="{ width: `${Math.min(progressInfo.percentage, 100)}%` }"
          ></div>
        </div>
        <div class="text-xs text-gray-500 dark:text-gray-400 mt-1">
          {{ Math.round(progressInfo.percentage) }}% complete
        </div>
      </div>

      <!-- Earned Date -->
      <div v-if="earned && earnedAt" class="text-xs text-gray-500 dark:text-gray-400 flex items-center justify-center">
        <CalendarIcon class="w-3 h-3 mr-1" />
        Earned {{ formatRelativeDate(earnedAt) }}
      </div>

      <!-- Associated Habit -->
      <div v-if="habit" class="text-xs text-gray-500 dark:text-gray-400 flex items-center justify-center">
        <HashtagIcon class="w-3 h-3 mr-1" />
        {{ habit.title }}
      </div>
    </div>

    <!-- Requirement Badge -->
    <div class="mt-4">
      <span
        class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
        :class="getBadgeTypeClasses()"
      >
        <component :is="getBadgeTypeIcon()" class="w-3 h-3 mr-1" />
        {{ getBadgeTypeName() }}
      </span>
    </div>

    <!-- Unlock Animation -->
    <div
      v-if="earned && showUnlockAnimation"
      class="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500 opacity-20 animate-pulse"
    ></div>
  </div>
</template>

<script setup lang="ts">
import {
  CheckIcon,
  CalendarIcon,
  HashtagIcon,
  StarIcon,
  FireIcon,
  TrophyIcon,
  SparklesIcon,
  LightningBoltIcon,
  AcademicCapIcon,
  HeartIcon,
  UserGroupIcon
} from '@heroicons/vue/24/outline'
import {
  StarIcon as StarSolidIcon,
  TrophyIcon as TrophySolidIcon,
  SparklesIcon as SparklesSolidIcon
} from '@heroicons/vue/24/solid'
import type { Achievement, Habit } from '~/types/database'

interface Props {
  achievement: Achievement
  earned: boolean
  earnedAt?: string
  habit?: Habit
}

const props = defineProps<Props>()

const { formatRelativeDate } = useUtils()
const { activeHabits, getHabitStreak, getTotalCompletions, habitLogs } = useHabits()

const showUnlockAnimation = ref(false)

// Calculate progress for unearned achievements
const progressInfo = computed(() => {
  if (props.earned) return null

  const requirement = props.achievement.requirement_type
  const target = props.achievement.requirement_value
  let current = 0

  switch (requirement) {
    case 'first_completion':
      current = habitLogs.value.length > 0 ? 1 : 0
      break
    case 'streak':
      current = Math.max(...activeHabits.value.map(habit => getHabitStreak(habit.id)), 0)
      break
    case 'active_habits':
      current = activeHabits.value.length
      break
    case 'total_completions':
      current = habitLogs.value.length
      break
  }

  return {
    current,
    target,
    percentage: (current / target) * 100
  }
})

const getBadgeClasses = () => {
  const baseClasses = 'shadow-lg'
  
  if (props.earned) {
    const earnedClasses = {
      bronze: 'bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-orange-500/25',
      silver: 'bg-gradient-to-br from-gray-300 to-gray-500 text-white shadow-gray-500/25',
      gold: 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-white shadow-yellow-500/25'
    }
    return `${baseClasses} ${earnedClasses[props.achievement.badge_type as keyof typeof earnedClasses] || earnedClasses.bronze}`
  }
  
  return `${baseClasses} bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500`
}

const getBadgeTypeClasses = () => {
  if (props.earned) {
    const classes = {
      bronze: 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-200',
      silver: 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200',
      gold: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200'
    }
    return classes[props.achievement.badge_type as keyof typeof classes] || classes.bronze
  }
  
  return 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
}

const getBadgeTypeIcon = () => {
  const icons = {
    bronze: StarSolidIcon,
    silver: SparklesSolidIcon,
    gold: TrophySolidIcon
  }
  return icons[props.achievement.badge_type as keyof typeof icons] || StarSolidIcon
}

const getBadgeTypeName = () => {
  const names = {
    bronze: 'Bronze',
    silver: 'Silver',
    gold: 'Gold'
  }
  return names[props.achievement.badge_type as keyof typeof names] || 'Bronze'
}

const getAchievementIcon = () => {
  // Map achievement types to icons
  const typeIcons = {
    first_completion: StarIcon,
    streak: FireIcon,
    active_habits: LightningBoltIcon,
    total_completions: TrophyIcon
  }
  
  // Default icons based on achievement name/description
  if (props.achievement.name.toLowerCase().includes('learning')) return AcademicCapIcon
  if (props.achievement.name.toLowerCase().includes('health')) return HeartIcon
  if (props.achievement.name.toLowerCase().includes('social')) return UserGroupIcon
  
  return typeIcons[props.achievement.requirement_type as keyof typeof typeIcons] || StarIcon
}

const getProgressBarColor = (percentage: number) => {
  if (percentage >= 80) return 'bg-green-500'
  if (percentage >= 60) return 'bg-yellow-500'
  if (percentage >= 40) return 'bg-orange-500'
  return 'bg-red-500'
}

// Show unlock animation when achievement is earned
watch(() => props.earned, (newEarned, oldEarned) => {
  if (newEarned && !oldEarned) {
    showUnlockAnimation.value = true
    setTimeout(() => {
      showUnlockAnimation.value = false
    }, 2000)
  }
})
</script>