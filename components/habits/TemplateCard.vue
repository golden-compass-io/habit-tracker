<template>
  <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
    <!-- Header -->
    <div class="flex items-start justify-between mb-4">
      <div class="flex items-center">
        <div
          class="w-10 h-10 rounded-lg flex items-center justify-center mr-3"
          :style="{ backgroundColor: template.category?.color || '#6366f1' }"
        >
          <component
            :is="getHeroIcon(template.icon || template.category?.icon || 'cube')"
            class="w-5 h-5 text-white"
          />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
            {{ template.title }}
          </h3>
          <p class="text-sm text-gray-500 dark:text-gray-400">
            {{ template.category?.name }}
          </p>
        </div>
      </div>

      <!-- Difficulty Badge -->
      <div class="flex items-center">
        <span
          class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
          :class="getDifficultyBadgeClass(template.difficulty_level)"
        >
          {{ getDifficultyLabel(template.difficulty_level) }}
        </span>
      </div>
    </div>

    <!-- Description -->
    <p class="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">
      {{ template.description }}
    </p>

    <!-- Details -->
    <div class="space-y-2 mb-4">
      <div class="flex items-center text-sm text-gray-500 dark:text-gray-400">
        <ClockIcon class="w-4 h-4 mr-2" />
        <span class="capitalize">{{ template.frequency }}</span>
        <span class="mx-2">•</span>
        <span>{{ template.target_value }} {{ template.unit }}</span>
      </div>
    </div>

    <!-- Tags -->
    <div class="flex flex-wrap gap-1 mb-4">
      <span
        v-for="tag in template.tags.slice(0, 3)"
        :key="tag"
        class="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
      >
        #{{ tag }}
      </span>
      <span
        v-if="template.tags.length > 3"
        class="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
      >
        +{{ template.tags.length - 3 }}
      </span>
    </div>

    <!-- Actions -->
    <div class="flex items-center justify-between">
      <div class="flex items-center text-xs text-gray-400 dark:text-gray-500">
        <StarIcon class="w-4 h-4 mr-1" />
        <span>{{ template.popularity_score }} uses</span>
      </div>

      <button
        @click="$emit('create-habit', template)"
        class="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
      >
        <PlusIcon class="w-3 h-3 mr-1" />
        Use Template
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { HabitTemplate } from '~/types/database'
import {
  ClockIcon,
  StarIcon,
  PlusIcon,
  CubeIcon,
  HeartIcon,
  AcademicCapIcon,
  BoltIcon,
  SparklesIcon,
  SwatchIcon,
  UserGroupIcon,
  BookOpenIcon,
  GlobeAltIcon,
  SpeakerWaveIcon,
  CalendarIcon,
  EnvelopeIcon,
  ClipboardDocumentListIcon,
  PencilIcon,
  PencilSquareIcon,
  MusicalNoteIcon,
  CameraIcon,
  PhoneIcon,
  GiftIcon,
  UsersIcon
} from '@heroicons/vue/24/outline'

interface Props {
  template: HabitTemplate
}

defineProps<Props>()

defineEmits<{
  'create-habit': [template: HabitTemplate]
}>()

// Icon mapping
const iconMap = {
  'cube': CubeIcon,
  'heart': HeartIcon,
  'academic-cap': AcademicCapIcon,
  'lightning-bolt': BoltIcon,
  'sparkles': SparklesIcon,
  'color-swatch': SwatchIcon,
  'user-group': UserGroupIcon,
  'book-open': BookOpenIcon,
  'globe': GlobeAltIcon,
  'volume-up': SpeakerWaveIcon,
  'calendar': CalendarIcon,
  'mail': EnvelopeIcon,
  'clock': ClockIcon,
  'clipboard-list': ClipboardDocumentListIcon,
  'pencil': PencilIcon,
  'pencil-alt': PencilSquareIcon,
  'music-note': MusicalNoteIcon,
  'camera': CameraIcon,
  'phone': PhoneIcon,
  'gift': GiftIcon,
  'users': UsersIcon,
  'beaker': CubeIcon, // fallback
  'footprints': CubeIcon, // fallback
  'utensils': CubeIcon, // fallback
  'lotus': SparklesIcon, // fallback
  'wind': CubeIcon, // fallback
  'device-mobile': CubeIcon, // fallback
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

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
