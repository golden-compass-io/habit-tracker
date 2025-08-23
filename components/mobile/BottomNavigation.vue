<template>
  <div class="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
    <nav class="flex items-center justify-around px-4 py-2 safe-area-pb">
      <NuxtLink
        v-for="item in navigationItems"
        :key="item.name"
        :to="item.href"
        class="flex flex-col items-center space-y-1 px-3 py-2 rounded-xl transition-all duration-200 min-w-0 flex-1"
        :class="isActiveRoute(item.href) 
          ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400' 
          : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'"
      >
        <component :is="item.icon" class="w-6 h-6 flex-shrink-0" />
        <span class="text-xs font-medium truncate">{{ item.name }}</span>
      </NuxtLink>
      
      <!-- Quick Add Button -->
      <button
        @click="openHabitForm"
        class="flex flex-col items-center space-y-1 px-3 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-colors duration-200 min-w-0"
      >
        <PlusIcon class="w-6 h-6 flex-shrink-0" />
        <span class="text-xs font-medium">Add</span>
      </button>
    </nav>
  </div>
</template>

<script setup lang="ts">
import {
  HomeIcon,
  CalendarDaysIcon,
  ChartBarIcon,
  TrophyIcon,
  PlusIcon
} from '@heroicons/vue/24/outline'
import {
  HomeIcon as HomeSolidIcon,
  CalendarDaysIcon as CalendarSolidIcon,
  ChartBarIcon as ChartSolidIcon,
  TrophyIcon as TrophySolidIcon
} from '@heroicons/vue/24/solid'

const route = useRoute()
const { openForm: openHabitForm } = useHabits()

const navigationItems = [
  { 
    name: 'Home', 
    href: '/dashboard', 
    icon: computed(() => isActiveRoute('/dashboard') ? HomeSolidIcon : HomeIcon)
  },
  { 
    name: 'Habits', 
    href: '/habits', 
    icon: computed(() => isActiveRoute('/habits') ? CalendarSolidIcon : CalendarDaysIcon)
  },
  { 
    name: 'Progress', 
    href: '/progress', 
    icon: computed(() => isActiveRoute('/progress') ? ChartSolidIcon : ChartBarIcon)
  },
  { 
    name: 'Awards', 
    href: '/achievements', 
    icon: computed(() => isActiveRoute('/achievements') ? TrophySolidIcon : TrophyIcon)
  }
]

const isActiveRoute = (href: string) => {
  return route.path === href || route.path.startsWith(href + '/')
}
</script>

<style scoped>
.safe-area-pb {
  padding-bottom: env(safe-area-inset-bottom);
}
</style>