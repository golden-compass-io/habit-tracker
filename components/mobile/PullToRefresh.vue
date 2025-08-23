<template>
  <div
    ref="containerElement"
    class="relative overflow-hidden"
    @touchstart="handleTouchStart"
    @touchmove="handleTouchMove"
    @touchend="handleTouchEnd"
  >
    <!-- Pull to Refresh Indicator -->
    <div
      class="absolute top-0 left-0 right-0 flex items-center justify-center text-gray-500 dark:text-gray-400 transition-all duration-300 z-10"
      :style="{ 
        height: `${Math.max(0, pullDistance)}px`,
        transform: `translateY(-${Math.max(0, MAX_PULL_DISTANCE - pullDistance)}px)`
      }"
    >
      <div class="text-center" v-if="pullDistance > 0">
        <div
          v-if="isRefreshing"
          class="animate-spin rounded-full h-6 w-6 border-2 border-indigo-600 border-t-transparent mx-auto mb-1"
        ></div>
        <ArrowPathIcon
          v-else
          class="w-6 h-6 mx-auto mb-1 transition-transform duration-200"
          :class="{ 'rotate-180': pullDistance >= REFRESH_THRESHOLD }"
        />
        <p class="text-xs">
          {{ isRefreshing ? 'Refreshing...' : pullDistance >= REFRESH_THRESHOLD ? 'Release to refresh' : 'Pull to refresh' }}
        </p>
      </div>
    </div>

    <!-- Content -->
    <div
      class="transition-transform duration-300"
      :style="{ transform: `translateY(${Math.max(0, pullDistance)}px)` }"
    >
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowPathIcon } from '@heroicons/vue/24/outline'

interface Props {
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false
})

const emit = defineEmits<{
  refresh: []
}>()

const containerElement = ref<HTMLElement>()
const isPulling = ref(false)
const isRefreshing = ref(false)
const startY = ref(0)
const currentY = ref(0)
const pullDistance = ref(0)

const REFRESH_THRESHOLD = 80
const MAX_PULL_DISTANCE = 120

// Touch handlers
const handleTouchStart = (event: TouchEvent) => {
  if (props.disabled || isRefreshing.value) return
  
  // Only start pull to refresh if we're at the top of the page
  if (window.scrollY > 0) return
  
  startY.value = event.touches[0].clientY
  currentY.value = startY.value
  isPulling.value = true
}

const handleTouchMove = (event: TouchEvent) => {
  if (props.disabled || !isPulling.value || isRefreshing.value) return
  
  currentY.value = event.touches[0].clientY
  const deltaY = currentY.value - startY.value
  
  // Only allow pulling down
  if (deltaY > 0 && window.scrollY === 0) {
    event.preventDefault()
    
    // Apply resistance to the pull
    const resistance = 0.5
    pullDistance.value = Math.min(MAX_PULL_DISTANCE, deltaY * resistance)
  } else {
    resetPull()
  }
}

const handleTouchEnd = (event: TouchEvent) => {
  if (props.disabled || !isPulling.value || isRefreshing.value) return
  
  isPulling.value = false
  
  if (pullDistance.value >= REFRESH_THRESHOLD) {
    triggerRefresh()
  } else {
    resetPull()
  }
}

const triggerRefresh = async () => {
  isRefreshing.value = true
  
  try {
    emit('refresh')
    
    // Wait for a minimum duration to show the loading state
    await new Promise(resolve => setTimeout(resolve, 1000))
  } finally {
    isRefreshing.value = false
    resetPull()
  }
}

const resetPull = () => {
  pullDistance.value = 0
}

// Cleanup on unmount
onUnmounted(() => {
  isPulling.value = false
  isRefreshing.value = false
  resetPull()
})

// Expose refresh method
defineExpose({
  triggerRefresh
})
</script>