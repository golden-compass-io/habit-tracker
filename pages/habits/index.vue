<template>
  <div>
    <div class="flex items-center justify-between mb-8">
      <div>
        <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          My Habits
        </h2>
        <p class="text-gray-600 dark:text-gray-400">
          Manage and track all your habits in one place
        </p>
      </div>

      <div class="flex items-center space-x-3">
        <NuxtLink
          to="/templates"
          class="btn-secondary flex items-center space-x-2"
        >
          <DocumentTextIcon class="w-5 h-5" />
          <span>Browse Templates</span>
        </NuxtLink>

        <button
          @click="openForm()"
          class="btn-primary flex items-center space-x-2"
        >
          <PlusIcon class="w-5 h-5" />
          <span>Add Habit</span>
        </button>
      </div>
    </div>

    <!-- Filter Tabs -->
    <div class="mb-6">
      <nav class="flex space-x-8" aria-label="Tabs">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          @click="activeTab = tab.key"
          class="whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200"
          :class="activeTab === tab.key
            ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
            : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'"
        >
          {{ tab.name }}
          <span
            class="ml-2 py-0.5 px-2 rounded-full text-xs"
            :class="activeTab === tab.key
              ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'"
          >
            {{ getTabCount(tab.key) }}
          </span>
        </button>
      </nav>
    </div>

    <!-- Habits List -->
    <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="i in 6" :key="i" class="card p-6 animate-pulse">
        <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-3"></div>
        <div class="h-3 bg-gray-200 dark:bg-gray-700 rounded mb-4 w-3/4"></div>
        <div class="flex justify-between items-center">
          <div class="h-6 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
          <div class="h-8 bg-gray-200 dark:bg-gray-700 rounded w-8"></div>
        </div>
      </div>
    </div>

    <div v-else-if="filteredHabits.length === 0" class="text-center py-12">
      <CalendarDaysIcon class="w-16 h-16 text-gray-400 mx-auto mb-4" />
      <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
        {{ getEmptyStateTitle() }}
      </h3>
      <p class="text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto">
        {{ getEmptyStateMessage() }}
      </p>
      <div v-if="activeTab === 'active'" class="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-3">
        <NuxtLink
          to="/templates"
          class="btn-secondary"
        >
          Browse Templates
        </NuxtLink>
        <span class="text-gray-400 dark:text-gray-500">or</span>
        <button
          @click="openForm()"
          class="btn-primary"
        >
          Create Custom Habit
        </button>
      </div>
    </div>

    <div v-else>
      <HabitGrid :habits="filteredHabits" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { PlusIcon, CalendarDaysIcon, DocumentTextIcon } from '@heroicons/vue/24/outline'
import { useHabits } from '../../composables/useHabits'
import HabitGrid from '../../components/habits/HabitGrid.vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

const {
  habits,
  activeHabits,
  pausedHabits,
  archivedHabits,
  loading,
  initializeHabits,
  openForm
} = useHabits()

const activeTab = ref<'all' | 'active' | 'paused' | 'archived'>('active')

const tabs = [
  { key: 'active' as const, name: 'Active' },
  { key: 'paused' as const, name: 'Paused' },
  { key: 'archived' as const, name: 'Archived' },
  { key: 'all' as const, name: 'All' }
]

const filteredHabits = computed(() => {
  switch (activeTab.value) {
    case 'active':
      return activeHabits.value
    case 'paused':
      return pausedHabits.value
    case 'archived':
      return archivedHabits.value
    default:
      return habits.value
  }
})

const getTabCount = (tab: string) => {
  switch (tab) {
    case 'active':
      return activeHabits.value.length
    case 'paused':
      return pausedHabits.value.length
    case 'archived':
      return archivedHabits.value.length
    default:
      return habits.value.length
  }
}

const getEmptyStateTitle = () => {
  switch (activeTab.value) {
    case 'active':
      return 'No active habits'
    case 'paused':
      return 'No paused habits'
    case 'archived':
      return 'No archived habits'
    default:
      return 'No habits found'
  }
}

const getEmptyStateMessage = () => {
  switch (activeTab.value) {
    case 'active':
      return 'Start building positive habits by creating your first one.'
    case 'paused':
      return 'Habits you pause will appear here. Take breaks when needed!'
    case 'archived':
      return 'Completed or old habits you\'ve archived will appear here.'
    default:
      return 'You haven\'t created any habits yet. Get started today!'
  }
}

// Handle template from query parameter
const route = useRoute()
const templateData = ref(null)

// Initialize data
onMounted(async () => {
  await initializeHabits()

  // Check if there's a template in the query params
  if (route.query.template) {
    try {
      templateData.value = JSON.parse(decodeURIComponent(route.query.template as string))
      // Open form with template data
      openForm(null, templateData.value)
    } catch (error) {
      console.error('Error parsing template data:', error)
    }
  }
})
</script>
