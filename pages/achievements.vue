<template>
  <div>
    <div class="flex items-center justify-between mb-8">
      <div>
        <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Achievements
        </h2>
        <p class="text-gray-600 dark:text-gray-400">
          Track your progress and unlock badges as you build better habits
        </p>
      </div>

      <!-- Progress Stats -->
      <div class="text-right">
        <div class="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
          {{ earnedAchievements.length }}/{{ achievements.length }}
        </div>
        <div class="text-sm text-gray-500 dark:text-gray-400 mb-3">
          {{ achievementProgress }}% Complete
        </div>
        <button
          @click="showProgressModal = true"
          class="btn-primary text-sm"
        >
          View Progress Details
        </button>
      </div>
    </div>

    <!-- Progress Overview -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div class="card p-6 text-center">
        <div class="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center mx-auto mb-3">
          <TrophyIcon class="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
        </div>
        <div class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
          {{ earnedAchievements.length }}
        </div>
        <div class="text-sm text-gray-500 dark:text-gray-400">Earned</div>
      </div>

      <div class="card p-6 text-center">
        <div class="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center mx-auto mb-3">
          <StarIcon class="w-6 h-6 text-gray-600 dark:text-gray-400" />
        </div>
        <div class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
          {{ availableAchievements.length }}
        </div>
        <div class="text-sm text-gray-500 dark:text-gray-400">Available</div>
      </div>

      <div class="card p-6 text-center">
        <div class="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center mx-auto mb-3">
          <FireIcon class="w-6 h-6 text-green-600 dark:text-green-400" />
        </div>
        <div class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
          {{ longestStreak }}
        </div>
        <div class="text-sm text-gray-500 dark:text-gray-400">Best Streak</div>
      </div>

      <div class="card p-6 text-center">
        <div class="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center mx-auto mb-3">
          <ChartBarIcon class="w-6 h-6 text-purple-600 dark:text-purple-400" />
        </div>
        <div class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
          {{ totalCompletions }}
        </div>
        <div class="text-sm text-gray-500 dark:text-gray-400">Total Logs</div>
      </div>
    </div>

    <!-- Achievement Categories -->
    <div class="space-y-8">
      <!-- Recently Earned -->
      <div v-if="recentAchievements.length > 0">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
          <SparklesIcon class="w-5 h-5 mr-2 text-yellow-500" />
          Recently Earned
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AchievementCard
            v-for="userAchievement in recentAchievements"
            :key="userAchievement.id"
            :achievement="userAchievement.achievement"
            :earned="true"
            :earned-at="userAchievement.earned_at"
            :habit="userAchievement.habit"
          />
        </div>
      </div>

      <!-- By Badge Type -->
      <div v-for="[badgeType, badgeAchievements] in Object.entries(achievementsByBadgeType)" :key="badgeType">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
          <component :is="getBadgeIcon(badgeType)" class="w-5 h-5 mr-2" :class="getBadgeIconColor(badgeType)" />
          {{ getBadgeTitle(badgeType) }} Achievements
          <span class="ml-2 px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-full">
            {{ getEarnedCount(badgeAchievements) }}/{{ badgeAchievements.length }}
          </span>
        </h3>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AchievementCard
            v-for="achievement in badgeAchievements"
            :key="achievement.id"
            :achievement="achievement"
            :earned="hasEarned(achievement.id)"
            :earned-at="getEarnedDate(achievement.id)"
            :habit="getAchievementHabit(achievement.id)"
          />
        </div>
      </div>
    </div>

    <!-- Achievement Progress Modal -->
    <AchievementProgressModal
      v-if="showProgressModal"
      @close="showProgressModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import {
  TrophyIcon,
  StarIcon,
  FireIcon,
  ChartBarIcon,
  SparklesIcon
} from '@heroicons/vue/24/outline'
import {
  TrophyIcon as TrophySolidIcon,
  StarIcon as StarSolidIcon,
  SparklesIcon as SparklesSolidIcon
} from '@heroicons/vue/24/solid'
import AchievementCard from '../components/achievements/AchievementCard.vue'
import AchievementProgressModal from '../components/achievements/AchievementProgressModal.vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

const {
  activeHabits,
  habitLogs,
  getHabitStreak,
  initializeHabits
} = useHabits()

const achievementsStore = useAchievementsStore()
const {
  achievements,
  userAchievements,
  earnedAchievements,
  availableAchievements,
  achievementsByBadgeType,
  achievementProgress,
  hasEarned
} = storeToRefs(achievementsStore)

const showProgressModal = ref(false)

// Initialize data
onMounted(async () => {
  await initializeHabits()
  await achievementsStore.fetchAchievements()
  await achievementsStore.fetchUserAchievements()
})

// Recent achievements (last 10)
const recentAchievements = computed(() =>
  userAchievements.value.slice(0, 10)
)

// Overall stats
const longestStreak = computed(() => {
  if (activeHabits.value.length === 0) return 0
  return Math.max(...activeHabits.value.map(habit => getHabitStreak(habit.id)))
})

const totalCompletions = computed(() => habitLogs.value.length)

// Helper functions
const getBadgeIcon = (badgeType: string) => {
  const icons = {
    bronze: StarSolidIcon,
    silver: SparklesSolidIcon,
    gold: TrophySolidIcon
  }
  return icons[badgeType as keyof typeof icons] || StarSolidIcon
}

const getBadgeIconColor = (badgeType: string) => {
  const colors = {
    bronze: 'text-orange-600 dark:text-orange-400',
    silver: 'text-gray-600 dark:text-gray-400',
    gold: 'text-yellow-600 dark:text-yellow-400'
  }
  return colors[badgeType as keyof typeof colors] || 'text-gray-600 dark:text-gray-400'
}

const getBadgeTitle = (badgeType: string) => {
  const titles = {
    bronze: 'Bronze',
    silver: 'Silver',
    gold: 'Gold'
  }
  return titles[badgeType as keyof typeof titles] || 'Bronze'
}

const getEarnedCount = (achievements: any[]) => {
  return achievements.filter(achievement => hasEarned.value(achievement.id)).length
}

const getEarnedDate = (achievementId: string) => {
  const userAchievement = userAchievements.value.find(ua => ua.achievement_id === achievementId)
  return userAchievement?.earned_at
}

const getAchievementHabit = (achievementId: string) => {
  const userAchievement = userAchievements.value.find(ua => ua.achievement_id === achievementId)
  return userAchievement?.habit
}
</script>
