<template>
  <span>{{ displayValue }}<slot/></span>
</template>

<script setup lang="ts">
interface Props {
  value: number
  duration?: number
  delay?: number
}

const props = withDefaults(defineProps<Props>(), {
  duration: 1000,
  delay: 0
})

const displayValue = ref(0)

const animateValue = (start: number, end: number, duration: number) => {
  const startTime = Date.now()
  const endTime = startTime + duration

  const updateValue = () => {
    const now = Date.now()
    const progress = Math.min((now - startTime) / duration, 1)

    // Easing function (ease-out)
    const easedProgress = 1 - Math.pow(1 - progress, 3)

    displayValue.value = Math.round(start + (end - start) * easedProgress)

    if (progress < 1) {
      requestAnimationFrame(updateValue)
    }
  }

  updateValue()
}

watch(() => props.value, (newValue, oldValue) => {
  setTimeout(() => {
    animateValue(oldValue || 0, newValue, props.duration)
  }, props.delay)
}, { immediate: true })

onMounted(() => {
  if (props.delay > 0) {
    setTimeout(() => {
      animateValue(0, props.value, props.duration)
    }, props.delay)
  } else {
    animateValue(0, props.value, props.duration)
  }
})
</script>
