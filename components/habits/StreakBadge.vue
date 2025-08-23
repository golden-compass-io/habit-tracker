<template>
  <div 
    v-if="streak > 0"
    class="inline-flex items-center rounded-full font-medium"
    :class="[sizeClasses, badgeClasses]"
  >
    <span class="mr-1">{{ streakEmoji }}</span>
    <span>{{ streak }}</span>
  </div>
</template>

<script setup lang="ts">
interface Props {
  streak: number
  size?: 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md'
})

const { getBadgeTypeForStreak, getStreakEmoji } = useUtils()

const sizeClasses = computed(() => {
  const sizes = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base'
  }
  return sizes[props.size]
})

const badgeType = computed(() => getBadgeTypeForStreak(props.streak))
const streakEmoji = computed(() => getStreakEmoji(props.streak))

const badgeClasses = computed(() => {
  if (!badgeType.value) {
    return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
  }
  
  const classes = {
    bronze: 'streak-badge-bronze shadow-sm',
    silver: 'streak-badge-silver shadow-md',
    gold: 'streak-badge-gold shadow-lg animate-pulse-slow'
  }
  
  return classes[badgeType.value]
})
</script>