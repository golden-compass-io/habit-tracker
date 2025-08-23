<template>
  <div>
    <Head>
      <Title>Habit Templates - Get Started Quickly</Title>
      <Meta name="description" content="Choose from popular habit templates to kickstart your journey. Pre-built habits for health, learning, productivity, and more." />
    </Head>

    <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
      <!-- Header -->
      <div class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
                Habit Templates
              </h1>
              <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Choose from popular habits to get started quickly
              </p>
            </div>
            <NuxtLink
              to="/habits/habits"
              class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              Back to Habits
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <!-- Category Filter -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Category
              </label>
              <select
                v-model="selectedCategory"
                class="w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="">All Categories</option>
                <option v-for="category in categories" :key="category.id" :value="category.id">
                  {{ category.name }}
                </option>
              </select>
            </div>

            <!-- Difficulty Filter -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Difficulty
              </label>
              <select
                v-model="selectedDifficulty"
                class="w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="">All Levels</option>
                <option value="1">Beginner</option>
                <option value="2">Easy</option>
                <option value="3">Moderate</option>
                <option value="4">Challenging</option>
                <option value="5">Expert</option>
              </select>
            </div>

            <!-- Frequency Filter -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Frequency
              </label>
              <select
                v-model="selectedFrequency"
                class="w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="">All Frequencies</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>

            <!-- Search -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Search
              </label>
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Search templates..."
                class="w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
            </div>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="flex justify-center py-12">
          <LoadingSpinner />
        </div>

        <!-- Templates Grid -->
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <TemplateCard
            v-for="template in filteredTemplates"
            :key="template.id"
            :template="template"
            @create-habit="createHabitFromTemplate"
          />
        </div>

        <!-- Empty State -->
        <div v-if="!loading && filteredTemplates.length === 0" class="text-center py-12">
          <div class="text-gray-400 dark:text-gray-500">
            <svg class="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <h3 class="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">No templates found</h3>
            <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Try adjusting your filters or search terms.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { HabitTemplate } from '~/types/database'
import LoadingSpinner from '../components/ui/LoadingSpinner.vue'
import TemplateCard from '../components/habits/TemplateCard.vue'

definePageMeta({
  middleware: 'auth',
  layout: 'dashboard'
})

const supabase = useSupabaseClient()

// State
const loading = ref(true)
const templates = ref<HabitTemplate[]>([])
const categories = ref([])
const selectedCategory = ref('')
const selectedDifficulty = ref('')
const selectedFrequency = ref('')
const searchQuery = ref('')

// Fetch data
const fetchTemplates = async () => {
  try {
    loading.value = true

    const [templatesResult, categoriesResult] = await Promise.all([
      supabase
        .from('habit_templates')
        .select(`
          *,
          category:categories(*)
        `)
        .order('popularity_score', { ascending: false }),

      supabase
        .from('categories')
        .select('*')
        .order('name')
    ])

    if (templatesResult.error) throw templatesResult.error
    if (categoriesResult.error) throw categoriesResult.error

    templates.value = templatesResult.data || []
    categories.value = categoriesResult.data || []
  } catch (error) {
    console.error('Error fetching templates:', error)
  } finally {
    loading.value = false
  }
}

// Computed filtered templates
const filteredTemplates = computed(() => {
  let filtered = [...templates.value]

  if (selectedCategory.value) {
    filtered = filtered.filter(t => t.category_id === selectedCategory.value)
  }

  if (selectedDifficulty.value) {
    filtered = filtered.filter(t => t.difficulty_level === parseInt(selectedDifficulty.value))
  }

  if (selectedFrequency.value) {
    filtered = filtered.filter(t => t.frequency === selectedFrequency.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(t =>
      t.title.toLowerCase().includes(query) ||
      t.description?.toLowerCase().includes(query) ||
      t.tags.some(tag => tag.toLowerCase().includes(query))
    )
  }

  return filtered
})

// Create habit from template
const createHabitFromTemplate = async (template: HabitTemplate) => {
  // Navigate to habits page with template data as query param
  const templateData = {
    id: template.id,
    title: template.title,
    description: template.description,
    category_id: template.category_id,
    frequency: template.frequency,
    target_value: template.target_value,
    unit: template.unit,
    icon: template.icon,
    difficulty_level: template.difficulty_level,
    tags: template.tags,
    category: template.category
  }

  await navigateTo(`/habits?template=${encodeURIComponent(JSON.stringify(templateData))}`)
}

// Initialize
onMounted(() => {
  fetchTemplates()
})
</script>
