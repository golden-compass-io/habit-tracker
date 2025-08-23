<template>
  <div class="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
    <div class="max-w-4xl w-full text-center">
      <div class="mb-12">
        <h1 class="text-6xl font-bold text-white mb-6 animate-slide-down">
          Build Better Habits
        </h1>
        <p class="text-xl text-indigo-100 mb-8 max-w-2xl mx-auto animate-slide-up">
          Track your daily habits, build streaks, and unlock achievements on your journey to becoming your best self.
        </p>
        
        <div class="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in">
          <NuxtLink
            to="/auth/signup"
            class="btn-primary text-lg px-8 py-4 bg-white text-indigo-600 hover:bg-indigo-50"
          >
            Get Started Free
          </NuxtLink>
          <NuxtLink
            to="/auth/login"
            class="border-2 border-white text-white hover:bg-white hover:text-indigo-600 px-8 py-4 rounded-lg font-medium transition-all duration-200"
          >
            Sign In
          </NuxtLink>
        </div>
      </div>

      <!-- Features Grid -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
        <div class="card p-6 bg-white/10 backdrop-blur-sm border-white/20 animate-fade-in" style="animation-delay: 0.2s">
          <div class="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <CalendarDaysIcon class="w-6 h-6 text-white" />
          </div>
          <h3 class="text-lg font-semibold text-white mb-2">Track Daily</h3>
          <p class="text-indigo-100 text-sm">
            Log your habits every day and watch your consistency grow over time.
          </p>
        </div>

        <div class="card p-6 bg-white/10 backdrop-blur-sm border-white/20 animate-fade-in" style="animation-delay: 0.4s">
          <div class="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <FireIcon class="w-6 h-6 text-white" />
          </div>
          <h3 class="text-lg font-semibold text-white mb-2">Build Streaks</h3>
          <p class="text-indigo-100 text-sm">
            Maintain momentum with streak tracking and never break the chain.
          </p>
        </div>

        <div class="card p-6 bg-white/10 backdrop-blur-sm border-white/20 animate-fade-in" style="animation-delay: 0.6s">
          <div class="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <TrophyIcon class="w-6 h-6 text-white" />
          </div>
          <h3 class="text-lg font-semibold text-white mb-2">Earn Rewards</h3>
          <p class="text-indigo-100 text-sm">
            Unlock achievements and badges as you reach important milestones.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CalendarDaysIcon, FireIcon, TrophyIcon } from '@heroicons/vue/24/outline'

definePageMeta({
  layout: 'default',
  middleware: 'guest'
})

// Redirect to dashboard if already authenticated
const { isAuthenticated } = useAuth()

watchEffect(() => {
  if (isAuthenticated.value) {
    navigateTo('/dashboard')
  }
})
</script>

<style scoped>
@keyframes slide-down {
  from {
    opacity: 0;
    transform: translateY(-30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-slide-down {
  animation: slide-down 0.6s ease-out;
}

.animate-slide-up {
  animation: slide-up 0.6s ease-out 0.2s both;
}
</style>