<template>
  <div class="relative">
    <Menu as="div" class="relative inline-block text-left">
      <div>
        <MenuButton class="flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200">
          <EllipsisVerticalIcon class="w-5 h-5" />
        </MenuButton>
      </div>

      <transition
        enter-active-class="transition duration-100 ease-out"
        enter-from-class="transform scale-95 opacity-0"
        enter-to-class="transform scale-100 opacity-100"
        leave-active-class="transition duration-75 ease-in"
        leave-from-class="transform scale-100 opacity-100"
        leave-to-class="transform scale-95 opacity-0"
      >
        <MenuItems class="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-lg bg-white dark:bg-gray-800 shadow-lg ring-1 ring-black ring-opacity-5 border border-gray-200 dark:border-gray-700 focus:outline-none">
          <div class="py-1">
            <!-- Edit -->
            <MenuItem v-slot="{ active }">
              <button
                @click="editHabit"
                :class="[
                  active ? 'bg-gray-50 dark:bg-gray-700' : '',
                  'flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 w-full text-left'
                ]"
              >
                <PencilIcon class="w-4 h-4 mr-3" />
                Edit Habit
              </button>
            </MenuItem>

            <!-- View Details -->
            <MenuItem v-slot="{ active }">
              <button
                @click="viewDetails"
                :class="[
                  active ? 'bg-gray-50 dark:bg-gray-700' : '',
                  'flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 w-full text-left'
                ]"
              >
                <ChartBarIcon class="w-4 h-4 mr-3" />
                View Details
              </button>
            </MenuItem>

            <!-- Pause/Resume -->
            <MenuItem v-if="habit.status === 'active'" v-slot="{ active }">
              <button
                @click="togglePause"
                :class="[
                  active ? 'bg-gray-50 dark:bg-gray-700' : '',
                  'flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 w-full text-left'
                ]"
              >
                <PauseIcon class="w-4 h-4 mr-3" />
                Pause Habit
              </button>
            </MenuItem>

            <MenuItem v-if="habit.status === 'paused'" v-slot="{ active }">
              <button
                @click="togglePause"
                :class="[
                  active ? 'bg-gray-50 dark:bg-gray-700' : '',
                  'flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 w-full text-left'
                ]"
              >
                <PlayIcon class="w-4 h-4 mr-3" />
                Resume Habit
              </button>
            </MenuItem>

            <!-- Archive/Restore -->
            <MenuItem v-if="habit.status !== 'archived'" v-slot="{ active }">
              <button
                @click="toggleArchive"
                :class="[
                  active ? 'bg-gray-50 dark:bg-gray-700' : '',
                  'flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 w-full text-left'
                ]"
              >
                <ArchiveBoxIcon class="w-4 h-4 mr-3" />
                Archive Habit
              </button>
            </MenuItem>

            <MenuItem v-if="habit.status === 'archived'" v-slot="{ active }">
              <button
                @click="toggleArchive"
                :class="[
                  active ? 'bg-gray-50 dark:bg-gray-700' : '',
                  'flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 w-full text-left'
                ]"
              >
                <ArrowUturnLeftIcon class="w-4 h-4 mr-3" />
                Restore Habit
              </button>
            </MenuItem>

            <!-- Divider -->
            <div class="border-t border-gray-200 dark:border-gray-700 my-1"></div>

            <!-- Delete -->
            <MenuItem v-slot="{ active }">
              <button
                @click="deleteHabit"
                :class="[
                  active ? 'bg-red-50 dark:bg-red-900/20' : '',
                  'flex items-center px-4 py-2 text-sm text-red-700 dark:text-red-400 w-full text-left'
                ]"
              >
                <TrashIcon class="w-4 h-4 mr-3" />
                Delete Habit
              </button>
            </MenuItem>
          </div>
        </MenuItems>
      </transition>
    </Menu>
  </div>
</template>

<script setup lang="ts">
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/vue'
import {
  EllipsisVerticalIcon,
  PencilIcon,
  ChartBarIcon,
  PauseIcon,
  PlayIcon,
  ArchiveBoxIcon,
  ArrowUturnLeftIcon,
  TrashIcon
} from '@heroicons/vue/24/outline'
import type { Habit } from '../../types/database'
import { useHabits } from '../../composables/useHabits'
import { useUIStore } from '../../stores/ui'

interface Props {
  habit: Habit
}

const props = defineProps<Props>()

const { updateHabit, deleteHabit: removeHabit, openForm } = useHabits()
const uiStore = useUIStore()

const editHabit = () => {
  openForm(props.habit)
}

const viewDetails = () => {
  // Navigate to habit details page
  navigateTo(`/habits/${props.habit.id}`)
}

const togglePause = async () => {
  const newStatus = props.habit.status === 'active' ? 'paused' : 'active'
  const result = await updateHabit(props.habit.id, { status: newStatus })
  
  if (result.success) {
    uiStore.showSuccess(
      `Habit ${newStatus === 'paused' ? 'paused' : 'resumed'} successfully!`
    )
  }
}

const toggleArchive = async () => {
  const newStatus = props.habit.status === 'archived' ? 'active' : 'archived'
  const result = await updateHabit(props.habit.id, { status: newStatus })
  
  if (result.success) {
    uiStore.showSuccess(
      `Habit ${newStatus === 'archived' ? 'archived' : 'restored'} successfully!`
    )
  }
}

const deleteHabit = async () => {
  const confirmed = confirm(
    'Are you sure you want to delete this habit? This action cannot be undone and will remove all associated data.'
  )
  
  if (!confirmed) return

  const result = await removeHabit(props.habit.id)
  
  if (result.success) {
    uiStore.showSuccess('Habit deleted successfully!')
  } else {
    uiStore.showError('Failed to delete habit', result.error)
  }
}
</script>