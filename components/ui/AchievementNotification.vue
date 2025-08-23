<template>
  <Teleport to="body">
    <Transition name="achievement" appear>
      <div
        v-if="newAchievement"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
        @click="dismissAchievement"
      >
        <div
          class="bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600 rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center transform"
          @click.stop
        >
          <div class="animate-bounce-gentle mb-4">
            <div class="w-20 h-20 mx-auto bg-white rounded-full flex items-center justify-center shadow-lg">
              <span class="text-4xl">🏆</span>
            </div>
          </div>
          
          <h2 class="text-2xl font-bold text-white mb-2">
            Achievement Unlocked!
          </h2>
          
          <h3 class="text-lg font-semibold text-yellow-100 mb-2">
            {{ newAchievement.achievement.name }}
          </h3>
          
          <p v-if="newAchievement.achievement.description" class="text-yellow-100 text-sm mb-6">
            {{ newAchievement.achievement.description }}
          </p>
          
          <div class="flex justify-center space-x-3">
            <button
              @click="dismissAchievement"
              class="bg-white text-yellow-600 px-6 py-2 rounded-lg font-medium hover:bg-yellow-50 transition-colors duration-200"
            >
              Awesome!
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
const achievementsStore = useAchievementsStore()
const { newAchievement } = storeToRefs(achievementsStore)

const dismissAchievement = () => {
  achievementsStore.dismissNewAchievement()
}

// Auto-dismiss after 10 seconds
watch(newAchievement, (achievement) => {
  if (achievement) {
    setTimeout(() => {
      dismissAchievement()
    }, 10000)
  }
})
</script>

<style scoped>
.achievement-enter-active,
.achievement-leave-active {
  transition: all 0.4s ease;
}

.achievement-enter-active .bg-gradient-to-br {
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.achievement-enter-from,
.achievement-leave-to {
  opacity: 0;
}

.achievement-enter-from .bg-gradient-to-br {
  transform: scale(0.5) rotate(-10deg);
}

.achievement-leave-to .bg-gradient-to-br {
  transform: scale(0.5) rotate(10deg);
}
</style>