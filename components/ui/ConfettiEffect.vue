<template>
  <Teleport to="body">
    <div
      v-if="show"
      class="fixed inset-0 pointer-events-none z-50 overflow-hidden"
    >
      <div
        v-for="particle in particles"
        :key="particle.id"
        class="absolute animate-pulse"
        :style="particle.style"
      >
        {{ particle.emoji }}
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
interface Props {
  show: boolean
  duration?: number
}

const props = withDefaults(defineProps<Props>(), {
  duration: 3000
})

interface Particle {
  id: number
  emoji: string
  style: Record<string, string>
}

const particles = ref<Particle[]>([])

const emojis = ['🎉', '🌟', '✨', '🎊', '💫', '⭐', '🔥', '💪', '🏆', '🎯']

const createParticle = (id: number): Particle => {
  const emoji = emojis[Math.floor(Math.random() * emojis.length)]
  const startX = Math.random() * window.innerWidth
  const startY = -50
  const endX = startX + (Math.random() - 0.5) * 200
  const endY = window.innerHeight + 50
  const rotation = Math.random() * 360
  const scale = 0.5 + Math.random() * 0.5
  const duration = 2 + Math.random() * 2

  return {
    id,
    emoji,
    style: {
      left: `${startX}px`,
      top: `${startY}px`,
      fontSize: `${16 * scale}px`,
      transform: `rotate(${rotation}deg)`,
      animation: `confetti-fall ${duration}s linear forwards`,
      '--end-x': `${endX}px`,
      '--end-y': `${endY}px`
    }
  }
}

const startConfetti = () => {
  particles.value = []
  
  // Create initial burst
  for (let i = 0; i < 20; i++) {
    particles.value.push(createParticle(i))
  }
  
  // Add more particles over time
  const interval = setInterval(() => {
    if (particles.value.length < 50) {
      particles.value.push(createParticle(Date.now()))
    }
  }, 100)
  
  // Clean up after duration
  setTimeout(() => {
    clearInterval(interval)
    particles.value = []
  }, props.duration)
}

watch(() => props.show, (newShow) => {
  if (newShow) {
    startConfetti()
  } else {
    particles.value = []
  }
})
</script>

<style scoped>
@keyframes confetti-fall {
  0% {
    transform: translateY(var(--start-y, -50px)) translateX(0) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translateY(var(--end-y, 100vh)) translateX(var(--end-x, 0)) rotate(720deg);
    opacity: 0;
  }
}
</style>