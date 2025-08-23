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
            <DialogPanel class="w-full max-w-md transform overflow-hidden rounded-2xl bg-white dark:bg-gray-800 p-6 text-left align-middle shadow-xl transition-all">
              <DialogTitle as="h3" class="text-lg font-medium leading-6 text-gray-900 dark:text-gray-100 mb-4">
                Log Entry for {{ habit.title }}
              </DialogTitle>

              <form @submit.prevent="handleSubmit" class="space-y-4">
                <!-- Date -->
                <div>
                  <label for="date" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Date
                  </label>
                  <input
                    id="date"
                    v-model="form.date"
                    type="date"
                    required
                    class="input-field"
                    :max="maxDate"
                    :disabled="loading"
                  />
                </div>

                <!-- Value -->
                <div>
                  <label for="value" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Amount
                  </label>
                  <div class="flex items-center space-x-3">
                    <input
                      id="value"
                      v-model.number="form.value"
                      type="number"
                      min="0"
                      step="0.1"
                      required
                      class="input-field flex-1"
                      :disabled="loading"
                    />
                    <span class="text-sm text-gray-500 dark:text-gray-400 min-w-0">
                      {{ habit.unit }}
                    </span>
                  </div>
                  <div class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Target: {{ habit.target_value }} {{ habit.unit }}
                  </div>
                </div>

                <!-- Notes -->
                <div>
                  <label for="notes" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Notes (optional)
                  </label>
                  <textarea
                    id="notes"
                    v-model="form.notes"
                    rows="3"
                    class="input-field"
                    placeholder="How did it go? Any observations?"
                    :disabled="loading"
                  ></textarea>
                </div>

                <!-- Quick Values -->
                <div>
                  <div class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Quick Values
                  </div>
                  <div class="grid grid-cols-4 gap-2">
                    <button
                      v-for="quickValue in quickValues"
                      :key="quickValue.value"
                      type="button"
                      @click="form.value = quickValue.value"
                      class="p-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                      :class="form.value === quickValue.value ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400' : ''"
                      :disabled="loading"
                    >
                      {{ quickValue.label }}
                    </button>
                  </div>
                </div>

                <!-- Existing Entry Warning -->
                <div v-if="existingEntry" class="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                  <div class="flex items-start">
                    <ExclamationTriangleIcon class="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5 mr-2 flex-shrink-0" />
                    <div class="text-sm">
                      <p class="text-yellow-800 dark:text-yellow-400 font-medium mb-1">
                        Entry already exists
                      </p>
                      <p class="text-yellow-700 dark:text-yellow-300">
                        You already logged {{ existingEntry.value }} {{ habit.unit }} on this date. 
                        This will update the existing entry.
                      </p>
                    </div>
                  </div>
                </div>

                <!-- Error Message -->
                <div v-if="error" class="text-red-600 dark:text-red-400 text-sm">
                  {{ error }}
                </div>

                <!-- Action Buttons -->
                <div class="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    @click="$emit('close')"
                    class="btn-secondary"
                    :disabled="loading"
                  >
                    Cancel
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
                      Saving...
                    </span>
                    <span v-else>
                      {{ existingEntry ? 'Update Entry' : 'Save Entry' }}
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
import { ExclamationTriangleIcon } from '@heroicons/vue/24/outline'
import { format } from 'date-fns'
import type { Habit } from '~/types/database'

interface Props {
  habit: Habit
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const { logHabit, habitLogs, loading, error } = useHabits()
const uiStore = useUIStore()

// Form state
const form = ref({
  date: format(new Date(), 'yyyy-MM-dd'),
  value: props.habit.target_value,
  notes: ''
})

// Max date is today
const maxDate = format(new Date(), 'yyyy-MM-dd')

// Quick value options based on target
const quickValues = computed(() => {
  const target = props.habit.target_value
  return [
    { label: '25%', value: Math.round(target * 0.25 * 10) / 10 },
    { label: '50%', value: Math.round(target * 0.5 * 10) / 10 },
    { label: '100%', value: target },
    { label: '150%', value: Math.round(target * 1.5 * 10) / 10 }
  ].filter(v => v.value > 0)
})

// Check if entry already exists for this date
const existingEntry = computed(() => {
  return habitLogs.value.find(
    log => log.habit_id === props.habit.id && log.date === form.value.date
  )
})

const isFormValid = computed(() => {
  return form.value.date && form.value.value > 0
})

const handleSubmit = async () => {
  if (!isFormValid.value) return

  const result = await logHabit(
    props.habit.id,
    form.value.date,
    form.value.value,
    form.value.notes.trim() || undefined
  )

  if (result.success) {
    uiStore.showSuccess(
      existingEntry.value ? 'Entry updated successfully!' : 'Entry logged successfully!',
      `Great job on ${props.habit.title}!`
    )
    emit('close')
  } else {
    uiStore.showError('Failed to save entry', result.error)
  }
}
</script>