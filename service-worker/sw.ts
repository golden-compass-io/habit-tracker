/// <reference types="vite/client" />
/// <reference lib="webworker" />
declare const self: ServiceWorkerGlobalScope

import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { NetworkFirst, CacheFirst } from 'workbox-strategies'

// Clean up outdated caches
cleanupOutdatedCaches()

// Precache and route all assets
precacheAndRoute(self.__WB_MANIFEST)

// Handle navigation requests with cache-first strategy
const handler = createHandlerBoundToURL('/index.html')
const navigationRoute = new NavigationRoute(handler, {
  denylist: [/^\/api/, /^\/auth/]
})
registerRoute(navigationRoute)

// Cache API responses with NetworkFirst strategy
registerRoute(
  ({ url }) => url.pathname.startsWith('/api'),
  new NetworkFirst({
    cacheName: 'api-cache',
    plugins: [{
      cacheKeyWillBeUsed: async ({ request }) => {
        return `${request.url}${request.method}${JSON.stringify(Object.fromEntries(request.headers))}`
      }
    }]
  })
)

// Cache static assets with CacheFirst strategy
registerRoute(
  ({ request }) => request.destination === 'image' || 
                   request.destination === 'style' ||
                   request.destination === 'script',
  new CacheFirst({
    cacheName: 'static-assets',
    plugins: [{
      cacheKeyWillBeUsed: async ({ request }) => request.url
    }]
  })
)

// Background sync for offline habit logging
interface HabitLogData {
  habitId: string
  date: string
  value: number
  notes?: string
  userId: string
}

const HABIT_LOG_QUEUE = 'habit-log-queue'

// Listen for background sync events
self.addEventListener('sync', (event) => {
  if (event.tag === HABIT_LOG_QUEUE) {
    event.waitUntil(syncHabitLogs())
  }
})

async function syncHabitLogs() {
  try {
    // Get queued habit logs from IndexedDB
    const db = await openDB()
    const transaction = db.transaction(['habitLogs'], 'readonly')
    const store = transaction.objectStore('habitLogs')
    const queuedLogs = await store.getAll()

    for (const log of queuedLogs) {
      try {
        // Attempt to sync with server
        const response = await fetch('/api/habit-logs', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(log.data)
        })

        if (response.ok) {
          // Remove from queue if successful
          const deleteTransaction = db.transaction(['habitLogs'], 'readwrite')
          const deleteStore = deleteTransaction.objectStore('habitLogs')
          await deleteStore.delete(log.id)
        }
      } catch (error) {
        console.error('Failed to sync habit log:', error)
      }
    }
  } catch (error) {
    console.error('Background sync failed:', error)
  }
}

// IndexedDB helper
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('HabitTrackerDB', 1)
    
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
    
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result
      
      if (!db.objectStoreNames.contains('habitLogs')) {
        const store = db.createObjectStore('habitLogs', { keyPath: 'id', autoIncrement: true })
        store.createIndex('timestamp', 'timestamp')
      }
    }
  })
}

// Push notifications for habit reminders
self.addEventListener('push', (event) => {
  if (!event.data) return

  const data = event.data.json()
  
  const options: NotificationOptions = {
    body: data.body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-64x64.png',
    vibrate: [200, 100, 200],
    data: data.data,
    actions: [
      {
        action: 'complete',
        title: 'Mark Complete',
        icon: '/icons/check.png'
      },
      {
        action: 'snooze',
        title: 'Remind Later',
        icon: '/icons/snooze.png'
      }
    ],
    requireInteraction: true
  }

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  )
})

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  if (event.action === 'complete') {
    // Handle habit completion
    event.waitUntil(
      clients.openWindow('/dashboard').then(client => {
        if (client) {
          client.postMessage({
            type: 'COMPLETE_HABIT',
            habitId: event.notification.data?.habitId
          })
        }
      })
    )
  } else if (event.action === 'snooze') {
    // Schedule reminder for later
    event.waitUntil(
      scheduleReminder(event.notification.data?.habitId, 3600000) // 1 hour
    )
  } else {
    // Default action - open app
    event.waitUntil(
      clients.openWindow('/dashboard')
    )
  }
})

async function scheduleReminder(habitId: string, delay: number) {
  // This would integrate with the server to schedule a reminder
  // For now, we'll use a simple setTimeout approach
  setTimeout(() => {
    self.registration.showNotification('Habit Reminder', {
      body: `Don't forget to complete your habit!`,
      icon: '/pwa-192x192.png',
      data: { habitId }
    })
  }, delay)
}

// Handle messages from the main thread
self.addEventListener('message', (event) => {
  if (event.data?.type === 'QUEUE_HABIT_LOG') {
    event.waitUntil(queueHabitLog(event.data.payload))
  }
})

async function queueHabitLog(logData: HabitLogData) {
  try {
    const db = await openDB()
    const transaction = db.transaction(['habitLogs'], 'readwrite')
    const store = transaction.objectStore('habitLogs')
    
    await store.add({
      data: logData,
      timestamp: Date.now()
    })

    // Register for background sync
    if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
      const registration = await navigator.serviceWorker.ready
      await registration.sync.register(HABIT_LOG_QUEUE)
    }
  } catch (error) {
    console.error('Failed to queue habit log:', error)
  }
}

// Skip waiting and claim clients
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})

// Activate event
self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim())
})