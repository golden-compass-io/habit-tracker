<template>
  <div>
    <div class="mb-8">
      <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
        Settings
      </h2>
      <p class="text-gray-600 dark:text-gray-400">
        Customize your habit tracking experience
      </p>
    </div>

    <div class="space-y-6">
      <!-- Appearance -->
      <div class="card p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
          <PaintBrushIcon class="w-5 h-5 mr-2 text-gray-500" />
          Appearance
        </h3>
        
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <div class="font-medium text-gray-900 dark:text-gray-100">Dark Mode</div>
              <div class="text-sm text-gray-500 dark:text-gray-400">Toggle between light and dark themes</div>
            </div>
            <button
              @click="toggleTheme"
              class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
              :class="isDarkMode ? 'bg-indigo-600' : 'bg-gray-200'"
            >
              <span
                class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
                :class="isDarkMode ? 'translate-x-5' : 'translate-x-0'"
              ></span>
            </button>
          </div>
        </div>
      </div>

      <!-- Notifications -->
      <div class="card p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
          <BellIcon class="w-5 h-5 mr-2 text-gray-500" />
          Notifications
        </h3>
        
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <div class="font-medium text-gray-900 dark:text-gray-100">Push Notifications</div>
              <div class="text-sm text-gray-500 dark:text-gray-400">
                {{ notificationPermission === 'granted' ? 'Enabled' : 'Get reminders for your habits' }}
              </div>
            </div>
            <button
              v-if="notificationPermission !== 'granted'"
              @click="enableNotifications"
              class="btn-primary text-sm"
              :disabled="enablingNotifications"
            >
              <span v-if="enablingNotifications">Enabling...</span>
              <span v-else>Enable</span>
            </button>
            <div v-else class="text-green-600 dark:text-green-400 text-sm font-medium flex items-center">
              <CheckIcon class="w-4 h-4 mr-1" />
              Enabled
            </div>
          </div>

          <div v-if="notificationPermission === 'granted'" class="space-y-3">
            <div class="flex items-center justify-between">
              <div>
                <div class="font-medium text-gray-900 dark:text-gray-100">Daily Reminders</div>
                <div class="text-sm text-gray-500 dark:text-gray-400">Remind me to check my habits</div>
              </div>
              <button
                @click="toggleDailyReminders"
                class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                :class="dailyReminders ? 'bg-indigo-600' : 'bg-gray-200'"
              >
                <span
                  class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
                  :class="dailyReminders ? 'translate-x-5' : 'translate-x-0'"
                ></span>
              </button>
            </div>

            <div v-if="dailyReminders" class="ml-4">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Reminder Time
              </label>
              <input
                v-model="reminderTime"
                type="time"
                class="input-field w-32"
                @change="updateReminderTime"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Privacy & Data -->
      <div class="card p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
          <ShieldCheckIcon class="w-5 h-5 mr-2 text-gray-500" />
          Privacy & Data
        </h3>
        
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <div class="font-medium text-gray-900 dark:text-gray-100">Analytics</div>
              <div class="text-sm text-gray-500 dark:text-gray-400">Help improve the app with usage data</div>
            </div>
            <button
              @click="toggleAnalytics"
              class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
              :class="analyticsEnabled ? 'bg-indigo-600' : 'bg-gray-200'"
            >
              <span
                class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
                :class="analyticsEnabled ? 'translate-x-5' : 'translate-x-0'"
              ></span>
            </button>
          </div>

          <div class="border-t border-gray-200 dark:border-gray-700 pt-4">
            <button
              @click="exportData"
              class="btn-secondary w-full sm:w-auto"
            >
              <ArrowDownTrayIcon class="w-4 h-4 mr-2" />
              Export My Data
            </button>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Download all your habit data as JSON
            </p>
          </div>
        </div>
      </div>

      <!-- PWA Settings -->
      <div class="card p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
          <DevicePhoneMobileIcon class="w-5 h-5 mr-2 text-gray-500" />
          App Settings
        </h3>
        
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <div class="font-medium text-gray-900 dark:text-gray-100">Installation Status</div>
              <div class="text-sm text-gray-500 dark:text-gray-400">
                {{ isInstalled ? 'App is installed' : 'App is running in browser' }}
              </div>
            </div>
            <div class="text-sm font-medium" :class="isInstalled ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'">
              {{ isInstalled ? 'Installed' : 'Browser' }}
            </div>
          </div>

          <div class="flex items-center justify-between">
            <div>
              <div class="font-medium text-gray-900 dark:text-gray-100">Connection Status</div>
              <div class="text-sm text-gray-500 dark:text-gray-400">
                {{ isOnline ? 'Connected to internet' : 'Working offline' }}
              </div>
            </div>
            <div class="flex items-center text-sm font-medium" :class="isOnline ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'">
              <div class="w-2 h-2 rounded-full mr-2" :class="isOnline ? 'bg-green-500' : 'bg-orange-500'"></div>
              {{ isOnline ? 'Online' : 'Offline' }}
            </div>
          </div>

          <div v-if="offlineReady" class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
            <div class="flex items-start">
              <CheckCircleIcon class="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 mr-2 flex-shrink-0" />
              <div class="text-sm">
                <p class="text-green-800 dark:text-green-200 font-medium">App ready for offline use</p>
                <p class="text-green-700 dark:text-green-300">You can now use the app without an internet connection.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Account -->
      <div class="card p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
          <UserIcon class="w-5 h-5 mr-2 text-gray-500" />
          Account
        </h3>
        
        <div class="space-y-4">
          <div>
            <div class="text-sm text-gray-500 dark:text-gray-400 mb-1">Email</div>
            <div class="font-medium text-gray-900 dark:text-gray-100">
              {{ user?.email }}
            </div>
          </div>

          <div class="border-t border-gray-200 dark:border-gray-700 pt-4">
            <button
              @click="handleSignOut"
              class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200 w-full sm:w-auto"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  PaintBrushIcon,
  BellIcon,
  ShieldCheckIcon,
  DevicePhoneMobileIcon,
  UserIcon,
  ArrowDownTrayIcon,
  CheckIcon,
  CheckCircleIcon
} from '@heroicons/vue/24/outline'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth'
})

const { user, signOut } = useAuth()
const uiStore = useUIStore()
const { habits, habitLogs } = useHabits()
const { 
  isInstalled, 
  isOnline, 
  offlineReady, 
  requestNotificationPermission,
  subscribeToNotifications
} = usePWA()
const { downloadJSON } = useUtils()

const { isDarkMode } = storeToRefs(uiStore)

// Notification settings
const { permission: notificationPermission } = useNotifications()
const enablingNotifications = ref(false)
const dailyReminders = ref(false)
const reminderTime = ref('20:00')
const analyticsEnabled = ref(true)

// Load settings from localStorage
onMounted(() => {
  dailyReminders.value = localStorage.getItem('daily-reminders') === 'true'
  reminderTime.value = localStorage.getItem('reminder-time') || '20:00'
  analyticsEnabled.value = localStorage.getItem('analytics-enabled') !== 'false'
})

const toggleTheme = () => {
  uiStore.toggleDarkMode()
}

const enableNotifications = async () => {
  enablingNotifications.value = true
  
  try {
    const granted = await requestNotificationPermission()
    
    if (granted) {
      await subscribeToNotifications()
      uiStore.showSuccess(
        'Notifications enabled!',
        'You\'ll now receive reminders for your habits.'
      )
    } else {
      uiStore.showError(
        'Notifications blocked',
        'Please enable notifications in your browser settings.'
      )
    }
  } catch (error) {
    uiStore.showError(
      'Failed to enable notifications',
      'Please try again or check your browser settings.'
    )
  } finally {
    enablingNotifications.value = false
  }
}

const toggleDailyReminders = () => {
  dailyReminders.value = !dailyReminders.value
  localStorage.setItem('daily-reminders', dailyReminders.value.toString())
  
  if (dailyReminders.value) {
    updateReminderTime()
  }
}

const updateReminderTime = () => {
  localStorage.setItem('reminder-time', reminderTime.value)
  
  // Here you would typically schedule daily reminders with the server
  uiStore.showSuccess('Reminder time updated!')
}

const toggleAnalytics = () => {
  analyticsEnabled.value = !analyticsEnabled.value
  localStorage.setItem('analytics-enabled', analyticsEnabled.value.toString())
  
  uiStore.showSuccess(
    analyticsEnabled.value ? 'Analytics enabled' : 'Analytics disabled'
  )
}

const exportData = async () => {
  try {
    const exportData = {
      user: {
        email: user.value?.email,
        id: user.value?.id
      },
      habits: habits.value,
      logs: habitLogs.value,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    }
    
    const filename = `habit-tracker-export-${new Date().toISOString().split('T')[0]}.json`
    downloadJSON(exportData, filename)
    
    uiStore.showSuccess(
      'Data exported successfully!',
      'Your habit data has been downloaded.'
    )
  } catch (error) {
    uiStore.showError(
      'Export failed',
      'Unable to export your data. Please try again.'
    )
  }
}

const handleSignOut = async () => {
  const confirmed = confirm('Are you sure you want to sign out?')
  if (confirmed) {
    await signOut()
  }
}
</script>