export const usePWA = () => {
  const isInstalled = ref(false)
  const isOnline = ref(true)
  const needsRefresh = ref(false)
  const offlineReady = ref(false)

  const checkInstallation = () => {
    // Check if app is installed (running in standalone mode)
    isInstalled.value = window.matchMedia('(display-mode: standalone)').matches ||
                       (window.navigator as any).standalone === true
  }

  const checkOnlineStatus = () => {
    isOnline.value = navigator.onLine
  }

  const updateServiceWorker = async () => {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.ready
      const waiting = registration.waiting

      if (waiting) {
        waiting.postMessage({ type: 'SKIP_WAITING' })
        needsRefresh.value = false

        // Reload the page to get the latest version
        window.location.reload()
      }
    }
  }

  const queueOfflineHabitLog = async (logData: any) => {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.ready
      const sw = registration.active

      if (sw) {
        sw.postMessage({
          type: 'QUEUE_HABIT_LOG',
          payload: logData
        })
      }
    }
  }

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission()
      return permission === 'granted'
    }
    return false
  }

  const subscribeToNotifications = async () => {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      try {
        const registration = await navigator.serviceWorker.ready

        // Check if already subscribed
        const existingSubscription = await registration.pushManager.getSubscription()
        if (existingSubscription) {
          return existingSubscription
        }

        // Create new subscription
        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: process.env.VAPID_PUBLIC_KEY // You'll need to set this
        })

        // Send subscription to server
        await $fetch('/api/notifications/subscribe', {
          method: 'POST',
          body: { subscription }
        })

        return subscription
      } catch (error) {
        console.error('Failed to subscribe to notifications:', error)
        return null
      }
    }
    return null
  }

  const scheduleHabitReminder = async (habitId: string, habitTitle: string, time: string) => {
    try {
      await $fetch('/api/notifications/schedule', {
        method: 'POST',
        body: {
          habitId,
          habitTitle,
          time,
          type: 'habit_reminder'
        }
      })
    } catch (error) {
      console.error('Failed to schedule reminder:', error)
    }
  }

  // Initialize PWA features
  onMounted(() => {
    checkInstallation()
    checkOnlineStatus()

    // Listen for online/offline events
    window.addEventListener('online', checkOnlineStatus)
    window.addEventListener('offline', checkOnlineStatus)

    // Listen for service worker updates
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        offlineReady.value = true
      })

      navigator.serviceWorker.register('/sw.ts').then((registration) => {
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                needsRefresh.value = true
              }
            })
          }
        })
      })

      // Listen for messages from service worker
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data?.type === 'COMPLETE_HABIT') {
          // Handle habit completion from notification
          const habitsStore = useHabitsStore()
          habitsStore.logHabit(event.data.habitId)
        }
      })
    }

    onUnmounted(() => {
      window.removeEventListener('online', checkOnlineStatus)
      window.removeEventListener('offline', checkOnlineStatus)
    })
  })

  return {
    isInstalled: readonly(isInstalled),
    isOnline: readonly(isOnline),
    needsRefresh: readonly(needsRefresh),
    offlineReady: readonly(offlineReady),
    updateServiceWorker,
    queueOfflineHabitLog,
    requestNotificationPermission,
    subscribeToNotifications,
    scheduleHabitReminder
  }
}
