<template>
  <div v-if="hasError" class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
    <div class="max-w-md w-full mx-auto p-6">
      <div class="text-center">
        <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 dark:bg-red-900/20 mb-4">
          <ExclamationTriangleIcon class="h-8 w-8 text-red-600 dark:text-red-400" />
        </div>
        
        <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Something went wrong
        </h1>
        
        <p class="text-gray-600 dark:text-gray-400 mb-6">
          We're sorry for the inconvenience. Please try refreshing the page or contact support if the problem persists.
        </p>

        <div v-if="isDev" class="mb-6 text-left">
          <details class="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <summary class="cursor-pointer text-sm font-medium text-red-800 dark:text-red-400 mb-2">
              Error Details (Development)
            </summary>
            <pre class="text-xs text-red-700 dark:text-red-300 whitespace-pre-wrap overflow-x-auto">{{ errorDetails }}</pre>
          </details>
        </div>
        
        <div class="space-y-3">
          <button
            @click="retry"
            class="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
          >
            Try Again
          </button>
          
          <button
            @click="goHome"
            class="w-full bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 px-4 py-2 rounded-lg font-medium transition-colors duration-200"
          >
            Go to Dashboard
          </button>
          
          <button
            @click="reportError"
            class="w-full text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 text-sm underline transition-colors duration-200"
          >
            Report this issue
          </button>
        </div>
      </div>
    </div>
  </div>
  
  <slot v-else />
</template>

<script setup lang="ts">
import { ExclamationTriangleIcon } from '@heroicons/vue/24/outline'

const hasError = ref(false)
const errorDetails = ref<string>('')
const isDev = process.dev

// Error handler
const handleError = (error: Error, errorInfo?: any) => {
  hasError.value = true
  errorDetails.value = `${error.message}\n\n${error.stack}`
  
  // Log error for debugging
  console.error('Error Boundary caught an error:', error, errorInfo)
  
  // In production, send to error tracking service
  if (!isDev) {
    // Example: Sentry, LogRocket, etc.
    // sendErrorToService(error, errorInfo)
  }
}

// Recovery actions
const retry = () => {
  hasError.value = false
  errorDetails.value = ''
  // Force re-render of the slot
  nextTick(() => {
    window.location.reload()
  })
}

const goHome = () => {
  hasError.value = false
  navigateTo('/dashboard')
}

const reportError = () => {
  const subject = encodeURIComponent('Bug Report - Habit Tracker')
  const body = encodeURIComponent(`
Please describe what you were doing when this error occurred:

---

Error Details:
${errorDetails.value}

Browser: ${navigator.userAgent}
URL: ${window.location.href}
Timestamp: ${new Date().toISOString()}
  `)
  
  window.open(`mailto:support@your-habit-tracker.com?subject=${subject}&body=${body}`)
}

// Global error handlers
onMounted(() => {
  // Handle Vue errors
  const app = getCurrentInstance()?.appContext.app
  if (app) {
    app.config.errorHandler = (error: any, instance: any, info: string) => {
      handleError(error, { instance, info })
    }
  }

  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    handleError(new Error(event.reason), { type: 'unhandledrejection' })
  })

  // Handle JavaScript errors
  window.addEventListener('error', (event) => {
    handleError(event.error || new Error(event.message), { 
      type: 'javascript',
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno
    })
  })
})

// Provide error handler to child components
provide('errorHandler', handleError)
</script>