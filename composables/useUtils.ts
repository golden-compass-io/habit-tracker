import { format, isToday, isYesterday, startOfWeek, endOfWeek, differenceInDays, parseISO } from 'date-fns'

export const useUtils = () => {
  const formatDate = (date: Date | string, formatStr: string = 'MMM dd, yyyy') => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    return format(dateObj, formatStr)
  }

  const formatRelativeDate = (date: Date | string) => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    
    if (isToday(dateObj)) return 'Today'
    if (isYesterday(dateObj)) return 'Yesterday'
    
    return formatDate(dateObj, 'MMM dd')
  }

  const getDateRange = (days: number) => {
    const endDate = new Date()
    const startDate = new Date(endDate.getTime() - (days - 1) * 24 * 60 * 60 * 1000)
    return { startDate, endDate }
  }

  const getWeekRange = (date?: Date) => {
    const targetDate = date || new Date()
    return {
      start: startOfWeek(targetDate, { weekStartsOn: 1 }), // Monday
      end: endOfWeek(targetDate, { weekStartsOn: 1 })
    }
  }

  const generateId = () => {
    return Math.random().toString(36).substr(2, 9)
  }

  const debounce = <T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): ((...args: Parameters<T>) => void) => {
    let timeoutId: NodeJS.Timeout
    
    return (...args: Parameters<T>) => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => func.apply(null, args), delay)
    }
  }

  const throttle = <T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): ((...args: Parameters<T>) => void) => {
    let inThrottle = false
    
    return (...args: Parameters<T>) => {
      if (!inThrottle) {
        func.apply(null, args)
        inThrottle = true
        setTimeout(() => inThrottle = false, limit)
      }
    }
  }

  const capitalizeFirst = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1)
  }

  const truncate = (str: string, length: number) => {
    return str.length > length ? str.substring(0, length) + '...' : str
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':')
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour % 12 || 12
    return `${displayHour}:${minutes} ${ampm}`
  }

  const getColorForCategory = (categoryName: string) => {
    const colors = {
      'Health & Fitness': '#ef4444',
      'Learning': '#3b82f6',
      'Productivity': '#10b981',
      'Mindfulness': '#8b5cf6',
      'Creative': '#f59e0b',
      'Social': '#ec4899'
    }
    return colors[categoryName as keyof typeof colors] || '#6b7280'
  }

  const getIconForCategory = (categoryName: string) => {
    const icons = {
      'Health & Fitness': 'heart',
      'Learning': 'academic-cap',
      'Productivity': 'lightning-bolt',
      'Mindfulness': 'sparkles',
      'Creative': 'color-swatch',
      'Social': 'user-group'
    }
    return icons[categoryName as keyof typeof icons] || 'cube'
  }

  const getBadgeTypeForStreak = (streak: number) => {
    if (streak >= 100) return 'gold'
    if (streak >= 30) return 'silver'
    if (streak >= 7) return 'bronze'
    return null
  }

  const getStreakEmoji = (streak: number) => {
    if (streak >= 365) return '🏆'
    if (streak >= 100) return '💎'
    if (streak >= 30) return '🌟'
    if (streak >= 7) return '🔥'
    return '⚡'
  }

  const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return regex.test(email)
  }

  const validatePassword = (password: string) => {
    return {
      isValid: password.length >= 8,
      hasMinLength: password.length >= 8,
      hasUppercase: /[A-Z]/.test(password),
      hasLowercase: /[a-z]/.test(password),
      hasNumbers: /\d/.test(password),
      hasSymbols: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch (error) {
      console.error('Failed to copy text: ', error)
      return false
    }
  }

  const downloadJSON = (data: any, filename: string) => {
    const jsonStr = JSON.stringify(data, null, 2)
    const blob = new Blob([jsonStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return {
    formatDate,
    formatRelativeDate,
    getDateRange,
    getWeekRange,
    generateId,
    debounce,
    throttle,
    capitalizeFirst,
    truncate,
    formatTime,
    getColorForCategory,
    getIconForCategory,
    getBadgeTypeForStreak,
    getStreakEmoji,
    validateEmail,
    validatePassword,
    copyToClipboard,
    downloadJSON
  }
}