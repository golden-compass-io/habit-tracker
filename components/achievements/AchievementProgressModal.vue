<template>
  <TransitionRoot appear :show="true" as="template">
    <Dialog as="div" @close="$emit('close')" class="relative z-50">
      <TransitionChild
        as="template"
        enter="duration-300 ease-out"
        enter-from="opacity-0"
        enter-to="opacity-100"
        leave="duration-200 ease-in"
        leave-from="opacity-100"
        leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-black bg-opacity-50" />
      </TransitionChild>

      <div class="fixed inset-0 overflow-y-auto">
        <div class="flex min-h-full items-center justify-center p-4 text-center">
          <TransitionChild
            as="template"
            enter="duration-300 ease-out"
            enter-from="opacity-0 scale-95"
            enter-to="opacity-100 scale-100"
            leave="duration-200 ease-in"
            leave-from="opacity-100 scale-100"
            leave-to="opacity-0 scale-95"
          >
            <DialogPanel class="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white dark:bg-gray-800 p-6 text-left align-middle shadow-xl transition-all">
              <DialogTitle as="h3" class="text-lg font-medium leading-6 text-gray-900 dark:text-gray-100 mb-6">
                Achievement Progress
              </DialogTitle>

              <!-- Overall Progress -->
              <div class="mb-8">
                <div class="flex items-center justify-between mb-4">
                  <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Overall Progress</span>
                  <span class="text-sm text-gray-500 dark:text-gray-400">
                    {{ earnedAchievements.length }}/{{ achievements.length }} ({{ achievementProgress }}%)
                  </span>
                </div>
                <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div
                    class="h-3 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-500"
                    :style="{ width: `${achievementProgress}%` }"
                  ></div>
                </div>
              </div>

              <!-- Progress by Category -->
              <div class="space-y-6">
                <h4 class="font-medium text-gray-900 dark:text-gray-100">Progress by Type</h4>
                
                <div class="space-y-4">
                  <!-- Streak Achievements -->
                  <div class="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                    <div class="flex items-center justify-between mb-2">
                      <div class="flex items-center">
                        <FireIcon class="w-5 h-5 text-orange-600 dark:text-orange-400 mr-2" />
                        <span class="font-medium text-gray-900 dark:text-gray-100">Streak Achievements</span>
                      </div>
                      <span class="text-sm text-gray-600 dark:text-gray-400">
                        {{ getProgressByType('streak').earned }}/{{ getProgressByType('streak').total }}
                      </span>
                    </div>
                    <div class="w-full bg-orange-200 dark:bg-orange-800 rounded-full h-2">
                      <div
                        class="h-2 rounded-full bg-orange-500 transition-all duration-300"
                        :style="{ width: `${getProgressByType('streak').percentage}%` }"
                      ></div>
                    </div>
                    <div class="mt-2 text-xs text-gray-600 dark:text-gray-400">
                      Best streak: {{ bestStreak }} days
                    </div>
                  </div>

                  <!-- Completion Achievements -->
                  <div class="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div class="flex items-center justify-between mb-2">
                      <div class="flex items-center">
                        <TrophyIcon class="w-5 h-5 text-green-600 dark:text-green-400 mr-2" />
                        <span class="font-medium text-gray-900 dark:text-gray-100">Completion Achievements</span>
                      </div>
                      <span class="text-sm text-gray-600 dark:text-gray-400">
                        {{ getProgressByType('total_completions').earned }}/{{ getProgressByType('total_completions').total }}
                      </span>
                    </div>
                    <div class="w-full bg-green-200 dark:bg-green-800 rounded-full h-2">
                      <div
                        class="h-2 rounded-full bg-green-500 transition-all duration-300"
                        :style="{ width: `${getProgressByType('total_completions').percentage}%` }"
                      ></div>
                    </div>
                    <div class="mt-2 text-xs text-gray-600 dark:text-gray-400">
                      Total completions: {{ totalCompletions }}
                    </div>
                  </div>

                  <!-- Habit Management Achievements -->
                  <div class="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <div class="flex items-center justify-between mb-2">
                      <div class="flex items-center">
                        <StarIcon class="w-5 h-5 text-purple-600 dark:text-purple-400 mr-2" />
                        <span class="font-medium text-gray-900 dark:text-gray-100">Habit Management</span>
                      </div>
                      <span class="text-sm text-gray-600 dark:text-gray-400">
                        {{ getProgressByType('active_habits').earned + getProgressByType('first_completion').earned }}/{{ getProgressByType('active_habits').total + getProgressByType('first_completion').total }}
                      </span>
                    </div>
                    <div class="w-full bg-purple-200 dark:bg-purple-800 rounded-full h-2">
                      <div
                        class="h-2 rounded-full bg-purple-500 transition-all duration-300"
                        :style="{ width: `${(getProgressByType('active_habits').earned + getProgressByType('first_completion').earned) / (getProgressByType('active_habits').total + getProgressByType('first_completion').total) * 100}%` }"
                      ></div>
                    </div>
                    <div class="mt-2 text-xs text-gray-600 dark:text-gray-400">
                      Active habits: {{ activeHabits.length }}
                    </div>
                  </div>
                </div>
              </div>

              <!-- Next Achievement -->
              <div v-if="nextAchievement" class="mt-8 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                <h4 class="font-medium text-gray-900 dark:text-gray-100 mb-2 flex items-center">
                  <SparklesIcon class="w-5 h-5 text-indigo-600 dark:text-indigo-400 mr-2" />
                  Next Achievement
                </h4>
                <div class="flex items-center justify-between">
                  <div>
                    <div class="font-medium text-gray-900 dark:text-gray-100">
                      {{ nextAchievement.name }}
                    </div>
                    <div class="text-sm text-gray-600 dark:text-gray-400">
                      {{ nextAchievement.description }}
                    </div>
                  </div>
                  <div class="text-right">
                    <div class="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                      {{ getNextAchievementProgress() }}
                    </div>
                  </div>
                </div>
              </div>

              <!-- Close Button -->
              <div class="mt-8 flex justify-end">
                <button
                  @click="$emit('close')"
                  class="btn-primary"
                >
                  Close
                </button>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import { Dialog, DialogPanel, DialogTitle, TransitionChild, TransitionRoot } from '@headlessui/vue'
import {
  FireIcon,
  TrophyIcon,
  StarIcon,
  SparklesIcon
} from '@heroicons/vue/24/outline'

const emit = defineEmits<{
  close: []
}>()

const {
  activeHabits,
  habitLogs,
  getHabitStreak
} = useHabits()

const achievementsStore = useAchievementsStore()
const {
  achievements,
  earnedAchievements,
  availableAchievements,
  achievementProgress,
  hasEarned
} = storeToRefs(achievementsStore)

// Calculate stats
const bestStreak = computed(() => {
  if (activeHabits.value.length === 0) return 0
  return Math.max(...activeHabits.value.map(habit => getHabitStreak(habit.id)))
})

const totalCompletions = computed(() => habitLogs.value.length)

// Get progress by achievement type
const getProgressByType = (type: string) => {
  const typeAchievements = achievements.value.filter(a => a.requirement_type === type)
  const earnedCount = typeAchievements.filter(a => hasEarned.value(a.id)).length
  
  return {
    earned: earnedCount,
    total: typeAchievements.length,
    percentage: typeAchievements.length > 0 ? (earnedCount / typeAchievements.length) * 100 : 0
  }
}

// Find next achievement to earn
const nextAchievement = computed(() => {
  const available = availableAchievements.value
  if (available.length === 0) return null
  
  // Sort by requirement value to find the "closest" one
  return available.sort((a, b) => a.requirement_value - b.requirement_value)[0]
})

const getNextAchievementProgress = () => {
  if (!nextAchievement.value) return ''
  
  const requirement = nextAchievement.value.requirement_type
  const target = nextAchievement.value.requirement_value
  let current = 0
  
  switch (requirement) {
    case 'first_completion':
      current = habitLogs.value.length > 0 ? 1 : 0
      break
    case 'streak':
      current = bestStreak.value
      break
    case 'active_habits':
      current = activeHabits.value.length
      break
    case 'total_completions':
      current = totalCompletions.value
      break
  }
  
  return `${current}/${target}`
}
</script>