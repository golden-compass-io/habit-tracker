import { defineStore } from 'pinia'

export const useUIStore = defineStore('ui', {
  state: () => ({
    isDarkMode: false,
    sidebarOpen: false,
    isMobile: false,
    notifications: [] as Array<{
      id: string
      type: 'success' | 'error' | 'warning' | 'info'
      title: string
      message?: string
      duration?: number
    }>,
    isLoading: false,
    currentView: 'dashboard' as 'dashboard' | 'habits' | 'progress' | 'achievements' | 'settings',
  }),

  getters: {
    theme: (state) => state.isDarkMode ? 'dark' : 'light',
    shouldShowSidebar: (state) => !state.isMobile || state.sidebarOpen,
  },

  actions: {
    toggleDarkMode() {
      this.isDarkMode = !this.isDarkMode
      this.updateHtmlClass()
      this.persistThemePreference()
    },

    setDarkMode(isDark: boolean) {
      this.isDarkMode = isDark
      this.updateHtmlClass()
      this.persistThemePreference()
    },

    initializeTheme() {
      // Check for saved preference or default to system preference
      const saved = localStorage.getItem('theme')
      if (saved) {
        this.isDarkMode = saved === 'dark'
      } else {
        this.isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches
      }
      this.updateHtmlClass()

      // Listen for system theme changes
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('theme')) {
          this.setDarkMode(e.matches)
        }
      })
    },

    updateHtmlClass() {
      if (process.client) {
        if (this.isDarkMode) {
          document.documentElement.classList.add('dark')
        } else {
          document.documentElement.classList.remove('dark')
        }
      }
    },

    persistThemePreference() {
      if (process.client) {
        localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light')
      }
    },

    toggleSidebar() {
      this.sidebarOpen = !this.sidebarOpen
    },

    setSidebarOpen(open: boolean) {
      this.sidebarOpen = open
    },

    setIsMobile(isMobile: boolean) {
      this.isMobile = isMobile
      if (!isMobile) {
        this.sidebarOpen = false
      }
    },

    setCurrentView(view: typeof this.currentView) {
      this.currentView = view
      // Close sidebar on mobile after navigation
      if (this.isMobile) {
        this.sidebarOpen = false
      }
    },

    addNotification(notification: {
      type: 'success' | 'error' | 'warning' | 'info'
      title: string
      message?: string
      duration?: number
    }) {
      const id = Math.random().toString(36).substr(2, 9)
      const newNotification = {
        id,
        duration: 5000,
        ...notification
      }

      this.notifications.push(newNotification)

      // Auto remove after duration
      setTimeout(() => {
        this.removeNotification(id)
      }, newNotification.duration)
    },

    removeNotification(id: string) {
      const index = this.notifications.findIndex(n => n.id === id)
      if (index > -1) {
        this.notifications.splice(index, 1)
      }
    },

    showSuccess(title: string, message?: string) {
      this.addNotification({ type: 'success', title, message })
    },

    showError(title: string, message?: string) {
      this.addNotification({ type: 'error', title, message })
    },

    showWarning(title: string, message?: string) {
      this.addNotification({ type: 'warning', title, message })
    },

    showInfo(title: string, message?: string) {
      this.addNotification({ type: 'info', title, message })
    },

    setLoading(loading: boolean) {
      this.isLoading = loading
    },

    clearAllNotifications() {
      this.notifications = []
    }
  }
})