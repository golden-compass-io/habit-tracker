<template>
  <ErrorBoundary>
    <div>
      <NuxtRouteAnnouncer />
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>

    <!-- Global Notifications -->
    <Notifications />

    <!-- Achievement Notifications -->
    <AchievementNotification />

    <!-- PWA Install Prompt -->
    <InstallPrompt />

    <!-- Update Available Banner -->
    <UpdateBanner />
    </div>
  </ErrorBoundary>
</template>

<script setup lang="ts">
import Notifications from '~/components/ui/Notifications.vue'
import AchievementNotification from '~/components/ui/AchievementNotification.vue'
import InstallPrompt from '~/components/ui/InstallPrompt.vue'
import UpdateBanner from '~/components/ui/UpdateBanner.vue'
import ErrorBoundary from '~/components/ui/ErrorBoundary.vue'
import { useUIStore } from '~/stores/ui'
// Initialize theme on app start
const uiStore = useUIStore()

onMounted(() => {
  uiStore.initializeTheme()

  // Handle responsive breakpoints
  const checkMobile = () => {
    uiStore.setIsMobile(window.innerWidth < 768)
  }

  checkMobile()
  window.addEventListener('resize', checkMobile)

  onUnmounted(() => {
    window.removeEventListener('resize', checkMobile)
  })
})
</script>
