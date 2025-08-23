<template>
  <Teleport to="body">
    <Transition name="slide-up" appear>
      <div
        v-if="showPrompt"
        class="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-sm"
      >
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 p-4">
          <div class="flex items-start space-x-3">
            <div class="flex-shrink-0">
              <div class="w-10 h-10 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center">
                <ArrowDownTrayIcon class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
            </div>
            
            <div class="flex-1 min-w-0">
              <h3 class="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Install Habit Tracker
              </h3>
              <p class="text-xs text-gray-600 dark:text-gray-400 mt-1">
                Get quick access and work offline
              </p>
            </div>
            
            <div class="flex items-center space-x-2">
              <button
                @click="install"
                class="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-3 py-1.5 rounded-md font-medium transition-colors duration-200"
                :disabled="installing"
              >
                <span v-if="installing" class="flex items-center">
                  <svg class="animate-spin -ml-1 mr-1 h-3 w-3 text-white" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Installing
                </span>
                <span v-else>Install</span>
              </button>
              
              <button
                @click="dismiss"
                class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1"
              >
                <XMarkIcon class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ArrowDownTrayIcon, XMarkIcon } from '@heroicons/vue/24/outline'

const showPrompt = ref(false)
const installing = ref(false)
const deferredPrompt = ref<any>(null)

onMounted(() => {
  // Check if already installed
  if (window.matchMedia('(display-mode: standalone)').matches || 
      (window.navigator as any).standalone === true) {
    return
  }

  // Check if user has dismissed the prompt recently
  const dismissed = localStorage.getItem('pwa-install-dismissed')
  if (dismissed) {
    const dismissedDate = new Date(dismissed)
    const now = new Date()
    const daysSinceDismissed = Math.floor((now.getTime() - dismissedDate.getTime()) / (1000 * 60 * 60 * 24))
    
    if (daysSinceDismissed < 7) {
      return
    }
  }

  // Listen for the beforeinstallprompt event
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferredPrompt.value = e
    
    // Show prompt after a delay
    setTimeout(() => {
      showPrompt.value = true
    }, 10000) // Show after 10 seconds
  })

  // Listen for app installation
  window.addEventListener('appinstalled', () => {
    showPrompt.value = false
    deferredPrompt.value = null
    
    // Show success notification
    const uiStore = useUIStore()
    uiStore.showSuccess(
      'App installed successfully!',
      'You can now access Habit Tracker from your home screen.'
    )
  })
})

const install = async () => {
  if (!deferredPrompt.value) return

  installing.value = true

  try {
    // Show the install prompt
    deferredPrompt.value.prompt()

    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.value.userChoice

    if (outcome === 'accepted') {
      showPrompt.value = false
    }
  } catch (error) {
    console.error('Installation failed:', error)
  } finally {
    installing.value = false
    deferredPrompt.value = null
  }
}

const dismiss = () => {
  showPrompt.value = false
  localStorage.setItem('pwa-install-dismissed', new Date().toISOString())
}
</script>

<style scoped>
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease-out;
}

.slide-up-enter-from {
  opacity: 0;
  transform: translateY(100%);
}

.slide-up-leave-to {
  opacity: 0;
  transform: translateY(100%);
}
</style>