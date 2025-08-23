export default defineNuxtPlugin(() => {
  // Web Vitals monitoring
  if (process.client) {
    // Monitor Core Web Vitals
    const vitals = {
      CLS: 0,
      FID: 0,
      LCP: 0,
      FCP: 0,
      TTFB: 0
    }

    // Largest Contentful Paint
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const lastEntry = entries[entries.length - 1]
        vitals.LCP = lastEntry.startTime
      })
      observer.observe({ entryTypes: ['largest-contentful-paint'] })
    }

    // First Input Delay
    const fid = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        vitals.FID = entry.processingStart - entry.startTime
      }
    })
    fid.observe({ entryTypes: ['first-input'] })

    // Cumulative Layout Shift
    let clsValue = 0
    const cls = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) {
          clsValue += entry.value
          vitals.CLS = clsValue
        }
      }
    })
    cls.observe({ entryTypes: ['layout-shift'] })

    // Report vitals after page load
    window.addEventListener('load', () => {
      setTimeout(() => {
        // Log performance metrics (in production, send to analytics)
        console.log('Web Vitals:', vitals)
        
        // Performance suggestions
        if (vitals.LCP > 2500) {
          console.warn('LCP is slow. Consider optimizing images and reducing server response time.')
        }
        if (vitals.FID > 100) {
          console.warn('FID is slow. Consider reducing JavaScript execution time.')
        }
        if (vitals.CLS > 0.1) {
          console.warn('CLS is high. Ensure images have dimensions and avoid inserting content above existing content.')
        }
      }, 1000)
    })

    // Error boundary for unhandled errors
    window.addEventListener('error', (event) => {
      console.error('Unhandled error:', event.error)
      // In production, send to error tracking service
    })

    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', event.reason)
      // In production, send to error tracking service
    })

    // Memory monitoring
    if ('memory' in performance) {
      const checkMemory = () => {
        const memory = (performance as any).memory
        const used = memory.usedJSHeapSize / 1048576 // Convert to MB
        const total = memory.totalJSHeapSize / 1048576
        
        if (used / total > 0.9) {
          console.warn('High memory usage detected:', { used, total })
        }
      }

      // Check memory every 30 seconds
      setInterval(checkMemory, 30000)
    }

    // Resource loading optimization
    const preloadCriticalResources = () => {
      // Preload fonts
      const fonts = [
        '/fonts/inter-var.woff2'
      ]
      
      fonts.forEach(font => {
        const link = document.createElement('link')
        link.rel = 'preload'
        link.as = 'font'
        link.type = 'font/woff2'
        link.crossOrigin = 'anonymous'
        link.href = font
        document.head.appendChild(link)
      })
    }

    // Run optimizations
    preloadCriticalResources()

    // Intersection Observer polyfill check
    if (!('IntersectionObserver' in window)) {
      console.warn('IntersectionObserver not supported. Consider adding a polyfill.')
    }

    // Service Worker check
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then((registration) => {
        console.log('Service Worker ready:', registration.scope)
      })
    }
  }
})