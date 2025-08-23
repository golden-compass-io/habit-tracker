export const useNotifications = () => {
  const permission = ref<NotificationPermission>('default')

  const checkPermission = () => {
    if ('Notification' in window) {
      permission.value = Notification.permission
    }
  }

  const requestPermission = async () => {
    if ('Notification' in window) {
      const result = await Notification.requestPermission()
      permission.value = result
      return result === 'granted'
    }
    return false
  }

  const sendNotification = (title: string, options?: NotificationOptions) => {
    if (permission.value === 'granted' && 'Notification' in window) {
      const notification = new Notification(title, {
        icon: '/icon-192x192.png',
        badge: '/icon-192x192.png',
        ...options
      })

      // Auto close after 5 seconds
      setTimeout(() => notification.close(), 5000)

      return notification
    }
    return null
  }

  const scheduleHabitReminder = (habitTitle: string, reminderTime: string) => {
    const now = new Date()
    const [hours, minutes] = reminderTime.split(':').map(Number)
    
    const reminderDate = new Date()
    reminderDate.setHours(hours, minutes, 0, 0)

    // If the time has passed today, schedule for tomorrow
    if (reminderDate <= now) {
      reminderDate.setDate(reminderDate.getDate() + 1)
    }

    const delay = reminderDate.getTime() - now.getTime()

    setTimeout(() => {
      sendNotification(`Time for ${habitTitle}!`, {
        body: 'Don\'t forget to complete your habit today.',
        tag: `habit-reminder-${habitTitle}`,
        requireInteraction: true
      })

      // Schedule for the next day
      setTimeout(() => scheduleHabitReminder(habitTitle, reminderTime), 24 * 60 * 60 * 1000)
    }, delay)
  }

  const sendAchievementNotification = (achievementName: string, description?: string) => {
    sendNotification(`🏆 Achievement Unlocked!`, {
      body: `${achievementName}${description ? `: ${description}` : ''}`,
      tag: `achievement-${achievementName}`,
      requireInteraction: true
    })
  }

  const sendStreakNotification = (habitTitle: string, streak: number) => {
    const streakMessages = {
      7: '🔥 One week streak!',
      30: '🌟 One month streak!',
      100: '💎 100-day streak!',
      365: '🏆 One year streak!'
    }

    const message = streakMessages[streak as keyof typeof streakMessages]
    if (message) {
      sendNotification(`${habitTitle} - ${message}`, {
        body: `You've completed ${habitTitle} for ${streak} days in a row!`,
        tag: `streak-${habitTitle}-${streak}`
      })
    }
  }

  // Initialize on composable creation
  onMounted(() => {
    checkPermission()
  })

  return {
    permission: readonly(permission),
    checkPermission,
    requestPermission,
    sendNotification,
    scheduleHabitReminder,
    sendAchievementNotification,
    sendStreakNotification
  }
}