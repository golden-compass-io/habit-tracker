<template>
  <Teleport to="body">
    <Transition name="slide-down" appear>
      <div
        v-if="needsRefresh"
        class="fixed top-0 left-0 right-0 z-50 bg-indigo-600 text-white"
      >
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="py-3">
            <div class="flex items-center justify-between flex-wrap">
              <div class="flex-1 flex items-center">
                <div class="flex items-center">
                  <ArrowPathIcon class="w-5 h-5 mr-2" />
                  <span class="text-sm font-medium">
                    New version available! Update to get the latest features.
                  </span>
                </div>
              </div>
              
              <div class="flex items-center space-x-3">
                <button
                  @click="updateApp"
                  class="bg-white text-indigo-600 px-4 py-1.5 rounded-md text-sm font-medium hover:bg-indigo-50 transition-colors duration-200"
                  :disabled="updating"
                >
                  <span v-if="updating" class="flex items-center">
                    <svg class="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Updating...
                  </span>
                  <span v-else>Update Now</span>
                </button>
                
                <button
                  @click="dismiss"
                  class="text-indigo-200 hover:text-white p-1"
                >
                  <XMarkIcon class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ArrowPathIcon, XMarkIcon } from '@heroicons/vue/24/outline'

const { needsRefresh, updateServiceWorker } = usePWA()
const updating = ref(false)

const updateApp = async () => {
  updating.value = true
  try {
    await updateServiceWorker()
  } catch (error) {
    console.error('Failed to update app:', error)
  } finally {
    updating.value = false
  }
}

const dismiss = () => {
  // This would typically hide the banner temporarily
  // In a real app, you might want to store this preference
  console.log('Update banner dismissed')
}
</script>

<style scoped>
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease-out;
}

.slide-down-enter-from {
  opacity: 0;
  transform: translateY(-100%);
}

.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-100%);
}
</style>