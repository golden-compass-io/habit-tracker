<template>
  <TransitionRoot appear :show="isFormOpen" as="template">
    <Dialog as="div" @close="closeForm" class="relative z-50">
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
            <DialogPanel class="w-full max-w-md transform overflow-hidden rounded-2xl bg-white dark:bg-gray-800 p-6 text-left align-middle shadow-xl transition-all">
              <DialogTitle as="h3" class="text-lg font-medium leading-6 text-gray-900 dark:text-gray-100 mb-4">
                {{ selectedHabit ? 'Edit Habit' : 'Create New Habit' }}
              </DialogTitle>

              <!-- Template Preview -->
              <div v-if="selectedTemplate" class="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <div class="flex items-center justify-between mb-3">
                  <div class="flex items-center">
                    <div
                      class="w-8 h-8 rounded-lg flex items-center justify-center mr-3"
                      :style="{ backgroundColor: selectedTemplate.category?.color || '#6366f1' }"
                    >
                      <component
                        :is="getHeroIcon(selectedTemplate.icon || selectedTemplate.category?.icon || 'cube')"
                        class="w-4 h-4 text-white"
                      />
                    </div>
                    <div>
                      <h4 class="text-sm font-medium text-blue-900 dark:text-blue-100">
                        Using Template: {{ selectedTemplate.title }}
                      </h4>
                      <p class="text-xs text-blue-600 dark:text-blue-300">
                        {{ selectedTemplate.category?.name }}
                      </p>
                    </div>
                  </div>
                  <span
                    class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                    :class="getDifficultyBadgeClass(selectedTemplate.difficulty_level)"
                  >
                    {{ getDifficultyLabel(selectedTemplate.difficulty_level) }}
                  </span>
                </div>
                <p class="text-xs text-blue-700 dark:text-blue-300 mb-2">
                  {{ selectedTemplate.description }}
                </p>
                <div class="flex items-center text-xs text-blue-600 dark:text-blue-400">
                  <span class="capitalize">{{ selectedTemplate.frequency }}</span>
                  <span class="mx-2">•</span>
                  <span>{{ selectedTemplate.target_value }} {{ selectedTemplate.unit }}</span>
                </div>
              </div>

              <form @submit.prevent="handleSubmit" class="space-y-4">
                <!-- Habit Title -->
                <div>
                  <label for="title" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Habit Name
                  </label>
                  <input
                    id="title"
                    v-model="form.title"
                    type="text"
                    required
                    class="input-field"
                    placeholder="e.g., Drink 8 glasses of water"
                    :disabled="loading"
                  />
                </div>

                <!-- Description -->
                <div>
                  <label for="description" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description (optional)
                  </label>
                  <textarea
                    id="description"
                    v-model="form.description"
                    rows="3"
                    class="input-field"
                    placeholder="Why is this habit important to you?"
                    :disabled="loading"
                  ></textarea>
                </div>

                <!-- Category -->
                <div>
                  <label for="category" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Category
                  </label>
                  <select
                    id="category"
                    v-model="form.category_id"
                    class="input-field"
                    :disabled="loading"
                  >
                    <option value="">Select a category</option>
                    <option
                      v-for="category in categories"
                      :key="category.id"
                      :value="category.id"
                    >
                      {{ category.name }}
                    </option>
                  </select>
                </div>

                <!-- Frequency -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Frequency
                  </label>
                  <div class="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      @click="form.frequency = 'daily'"
                      class="p-3 rounded-lg border-2 transition-all duration-200"
                      :class="form.frequency === 'daily'
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400'
                        : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'"
                      :disabled="loading"
                    >
                      <CalendarDaysIcon class="w-5 h-5 mx-auto mb-1" />
                      <div class="text-sm font-medium">Daily</div>
                    </button>
                    <button
                      type="button"
                      @click="form.frequency = 'weekly'"
                      class="p-3 rounded-lg border-2 transition-all duration-200"
                      :class="form.frequency === 'weekly'
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400'
                        : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'"
                      :disabled="loading"
                    >
                      <CalendarIcon class="w-5 h-5 mx-auto mb-1" />
                      <div class="text-sm font-medium">Weekly</div>
                    </button>
                  </div>
                </div>

                <!-- Target & Unit -->
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label for="target" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Target
                    </label>
                    <input
                      id="target"
                      v-model.number="form.target_value"
                      type="number"
                      min="1"
                      required
                      class="input-field"
                      :disabled="loading"
                    />
                  </div>
                  <div>
                    <label for="unit" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Unit
                    </label>
                    <select
                      id="unit"
                      v-model="form.unit"
                      class="input-field"
                      :disabled="loading"
                    >
                      <option value="times">times</option>
                      <option value="minutes">minutes</option>
                      <option value="hours">hours</option>
                      <option value="pages">pages</option>
                      <option value="glasses">glasses</option>
                      <option value="steps">steps</option>
                      <option value="miles">miles</option>
                      <option value="kilometers">kilometers</option>
                    </select>
                  </div>
                </div>

                <!-- Reminder Time -->
                <div>
                  <label for="reminder" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Reminder Time (optional)
                  </label>
                  <input
                    id="reminder"
                    v-model="form.reminder_time"
                    type="time"
                    class="input-field"
                    :disabled="loading"
                  />
                </div>

                <!-- Error Message -->
                <div v-if="error" class="text-red-600 dark:text-red-400 text-sm">
                  {{ error }}
                </div>

                <!-- Action Buttons -->
                <div class="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    @click="closeForm"
                    class="btn-secondary"
                    :disabled="loading"
                  >
                    Cancel
                  </button>

                  <button
                    v-if="selectedHabit"
                    type="button"
                    @click="handleDelete"
                    class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
                    :disabled="loading"
                  >
                    Delete
                  </button>

                  <button
                    type="submit"
                    class="btn-primary"
                    :disabled="loading || !isFormValid"
                  >
                    <span v-if="loading" class="flex items-center">
                      <svg class="animate-spin -ml-1 mr-3 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {{ selectedHabit ? 'Updating...' : 'Creating...' }}
                    </span>
                    <span v-else>
                      {{ selectedHabit ? 'Update Habit' : 'Create Habit' }}
                    </span>
                  </button>
                </div>
              </form>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import { Dialog, DialogPanel, DialogTitle, TransitionChild, TransitionRoot } from '@headlessui/vue'
import { CalendarDaysIcon, CalendarIcon, CubeIcon, HeartIcon, AcademicCapIcon, BoltIcon, SparklesIcon } from '@heroicons/vue/24/outline'
import { useHabits } from '../../composables/useHabits'
import { useUIStore } from '../../stores/ui'

const {
  isFormOpen,
  selectedHabit,
  selectedTemplate,
  categories,
  loading,
  error,
  createHabit,
  updateHabit,
  deleteHabit,
  closeForm
} = useHabits()

const uiStore = useUIStore()

// Form state
const form = ref({
  title: '',
  description: '',
  category_id: '',
  frequency: 'daily' as 'daily' | 'weekly',
  target_value: 1,
  unit: 'times',
  reminder_time: ''
})

// Initialize form when modal opens/habit/template changes
watch([isFormOpen, selectedHabit, selectedTemplate], ([isOpen, habit, template]) => {
  if (isOpen) {
    if (habit) {
      // Edit mode - populate form with existing data
      form.value = {
        title: habit.title,
        description: habit.description || '',
        category_id: habit.category_id || '',
        frequency: habit.frequency,
        target_value: habit.target_value,
        unit: habit.unit,
        reminder_time: habit.reminder_time || ''
      }
    } else if (template) {
      // Create from template - populate form with template data
      form.value = {
        title: template.title,
        description: template.description || '',
        category_id: template.category_id || '',
        frequency: template.frequency,
        target_value: template.target_value,
        unit: template.unit,
        reminder_time: ''
      }
    } else {
      // Create mode - reset form
      form.value = {
        title: '',
        description: '',
        category_id: '',
        frequency: 'daily',
        target_value: 1,
        unit: 'times',
        reminder_time: ''
      }
    }
  }
})

// Ensure form is properly initialized on mount
onMounted(() => {
  if (!form.value.title) {
    form.value = {
      title: '',
      description: '',
      category_id: '',
      frequency: 'daily',
      target_value: 1,
      unit: 'times',
      reminder_time: ''
    }
  }
})

const isFormValid = computed(() => {
  return form.value.title?.trim() !== '' && form.value.target_value > 0
})

const handleSubmit = async () => {
  if (!isFormValid.value) return

  const habitData = {
    title: form.value.title?.trim() || '',
    description: form.value.description?.trim() || null,
    category_id: form.value.category_id && form.value.category_id !== '' ? form.value.category_id : null,
    frequency: form.value.frequency,
    target_value: form.value.target_value,
    unit: form.value.unit,
    reminder_time: form.value.reminder_time && form.value.reminder_time !== '' ? form.value.reminder_time : null
  }

  let result
  if (selectedHabit.value) {
    result = await updateHabit(selectedHabit.value.id, habitData)
  } else {
    result = await createHabit(habitData)
    
    // If created from template, update template popularity
    if (result.success && selectedTemplate.value) {
      const supabase = useSupabaseClient()
      await supabase
        .from('habit_templates')
        .update({ popularity_score: selectedTemplate.value.popularity_score + 1 })
        .eq('id', selectedTemplate.value.id)
    }
  }

  if (result.success) {
    uiStore.showSuccess(
      selectedHabit.value ? 'Habit updated successfully!' : 'Habit created successfully!',
      'Keep up the great work building positive habits.'
    )
  } else {
    uiStore.showError('Something went wrong', result.error)
  }
}

const handleDelete = async () => {
  if (!selectedHabit.value) return

  const confirmed = confirm('Are you sure you want to delete this habit? This action cannot be undone.')
  if (!confirmed) return

  const result = await deleteHabit(selectedHabit.value.id)

  if (result.success) {
    uiStore.showSuccess('Habit deleted successfully!')
  } else {
    uiStore.showError('Failed to delete habit', result.error)
  }
}

// Icon mapping and helper functions
const iconMap = {
  'cube': CubeIcon,
  'heart': HeartIcon,
  'academic-cap': AcademicCapIcon,
  'lightning-bolt': BoltIcon,
  'sparkles': SparklesIcon,
}

const getHeroIcon = (iconName: string) => {
  return iconMap[iconName as keyof typeof iconMap] || CubeIcon
}

const getDifficultyLabel = (level: number): string => {
  const labels = {
    1: 'Beginner',
    2: 'Easy',
    3: 'Moderate',
    4: 'Challenging',
    5: 'Expert'
  }
  return labels[level as keyof typeof labels] || 'Unknown'
}

const getDifficultyBadgeClass = (level: number): string => {
  const classes = {
    1: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    2: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    3: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    4: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    5: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
  }
  return classes[level as keyof typeof classes] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
}
</script>
