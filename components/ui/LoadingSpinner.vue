<template>
  <div class="flex items-center justify-center" :class="containerClasses">
    <div
      class="animate-spin rounded-full border-2 border-transparent"
      :class="[sizeClasses, colorClasses]"
    ></div>
    <span v-if="text" class="ml-3 text-sm font-medium" :class="textColorClasses">
      {{ text }}
    </span>
  </div>
</template>

<script setup lang="ts">
interface Props {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  color?: 'primary' | 'white' | 'gray'
  text?: string
  fullScreen?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  color: 'primary',
  fullScreen: false
})

const containerClasses = computed(() => ({
  'fixed inset-0 bg-white dark:bg-gray-900 bg-opacity-90 z-50': props.fullScreen,
  'p-4': props.fullScreen
}))

const sizeClasses = computed(() => {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
    xl: 'h-12 w-12'
  }
  return sizes[props.size]
})

const colorClasses = computed(() => {
  const colors = {
    primary: 'border-t-indigo-600 border-r-indigo-600',
    white: 'border-t-white border-r-white',
    gray: 'border-t-gray-600 border-r-gray-600'
  }
  return colors[props.color]
})

const textColorClasses = computed(() => {
  const colors = {
    primary: 'text-gray-700 dark:text-gray-300',
    white: 'text-white',
    gray: 'text-gray-600 dark:text-gray-400'
  }
  return colors[props.color]
})
</script>