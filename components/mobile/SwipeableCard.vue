<template>
  <div
    ref="cardElement"
    class="relative overflow-hidden touch-pan-y"
    :class="cardClasses"
    @touchstart="handleTouchStart"
    @touchmove="handleTouchMove"
    @touchend="handleTouchEnd"
    :style="cardStyle"
  >
    <!-- Main Content -->
    <div class="relative z-10 bg-white dark:bg-gray-800 transition-transform duration-200" :style="contentStyle">
      <slot />
    </div>

    <!-- Left Action (Complete) -->
    <div
      class="absolute inset-y-0 left-0 flex items-center justify-center bg-green-500 text-white px-6 transition-opacity duration-200"
      :style="{ opacity: leftActionOpacity }"
    >
      <div class="text-center">
        <CheckIcon class="w-6 h-6 mx-auto mb-1" />
        <span class="text-xs font-medium">Complete</span>
      </div>
    </div>

    <!-- Right Action (More) -->
    <div
      class="absolute inset-y-0 right-0 flex items-center justify-center bg-gray-500 text-white px-6 transition-opacity duration-200"
      :style="{ opacity: rightActionOpacity }"
    >
      <div class="text-center">
        <EllipsisHorizontalIcon class="w-6 h-6 mx-auto mb-1" />
        <span class="text-xs font-medium">More</span>
      </div>
    </div>

    <!-- Swipe Hint -->
    <div
      v-if="showHint && !hasInteracted"
      class="absolute inset-0 bg-black bg-opacity-10 flex items-center justify-center z-20 animate-pulse"
    >
      <div class="text-center text-gray-600 dark:text-gray-300">
        <ArrowsRightLeftIcon class="w-8 h-8 mx-auto mb-2" />
        <p class="text-sm">Swipe for actions</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CheckIcon, EllipsisHorizontalIcon, ArrowsRightLeftIcon } from '@heroicons/vue/24/outline'

interface Props {
  showHint?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showHint: false,
  disabled: false
})

const emit = defineEmits<{
  leftAction: []
  rightAction: []
}>()

const cardElement = ref<HTMLElement>()
const isDragging = ref(false)
const startX = ref(0)
const currentX = ref(0)
const hasInteracted = ref(false)

const SWIPE_THRESHOLD = 80
const MAX_SWIPE = 120

// Computed properties for styles
const translateX = computed(() => {
  if (props.disabled) return 0
  return Math.max(-MAX_SWIPE, Math.min(MAX_SWIPE, currentX.value - startX.value))
})

const leftActionOpacity = computed(() => {
  return Math.max(0, Math.min(1, translateX.value / SWIPE_THRESHOLD))
})

const rightActionOpacity = computed(() => {
  return Math.max(0, Math.min(1, -translateX.value / SWIPE_THRESHOLD))
})

const cardClasses = computed(() => ({
  'cursor-grab': !props.disabled && !isDragging.value,
  'cursor-grabbing': !props.disabled && isDragging.value,
  'select-none': !props.disabled,
}))

const cardStyle = computed(() => ({
  userSelect: props.disabled ? 'auto' : 'none',
}))

const contentStyle = computed(() => ({
  transform: `translateX(${translateX.value}px)`,
}))

// Touch handlers
const handleTouchStart = (event: TouchEvent) => {
  if (props.disabled) return
  
  hasInteracted.value = true
  isDragging.value = true
  startX.value = event.touches[0].clientX
  currentX.value = startX.value
}

const handleTouchMove = (event: TouchEvent) => {
  if (props.disabled || !isDragging.value) return
  
  event.preventDefault()
  currentX.value = event.touches[0].clientX
}

const handleTouchEnd = (event: TouchEvent) => {
  if (props.disabled || !isDragging.value) return
  
  isDragging.value = false
  
  const deltaX = currentX.value - startX.value
  
  // Check if swipe threshold was met
  if (Math.abs(deltaX) >= SWIPE_THRESHOLD) {
    if (deltaX > 0) {
      emit('leftAction')
    } else {
      emit('rightAction')
    }
  }
  
  // Reset position
  setTimeout(() => {
    currentX.value = startX.value
  }, 200)
}

// Mouse support for desktop testing
const handleMouseDown = (event: MouseEvent) => {
  if (props.disabled) return
  
  hasInteracted.value = true
  isDragging.value = true
  startX.value = event.clientX
  currentX.value = startX.value
  
  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging.value) return
    e.preventDefault()
    currentX.value = e.clientX
  }
  
  const handleMouseUp = () => {
    if (!isDragging.value) return
    
    isDragging.value = false
    
    const deltaX = currentX.value - startX.value
    
    if (Math.abs(deltaX) >= SWIPE_THRESHOLD) {
      if (deltaX > 0) {
        emit('leftAction')
      } else {
        emit('rightAction')
      }
    }
    
    setTimeout(() => {
      currentX.value = startX.value
    }, 200)
    
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
  }
  
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

onMounted(() => {
  if (cardElement.value && !props.disabled) {
    cardElement.value.addEventListener('mousedown', handleMouseDown)
  }
})

onUnmounted(() => {
  if (cardElement.value) {
    cardElement.value.removeEventListener('mousedown', handleMouseDown)
  }
})
</script>