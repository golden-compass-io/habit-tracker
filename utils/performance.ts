/**
 * Performance optimization utilities
 */

// Lazy loading utility for components
export const createAsyncComponent = (loader: () => Promise<any>) => {
  return defineAsyncComponent({
    loader,
    loadingComponent: () => h('div', { class: 'animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-32' }),
    errorComponent: () => h('div', { class: 'text-red-500 text-center p-4' }, 'Failed to load component'),
    delay: 200,
    timeout: 10000
  })
}

// Image lazy loading utility
export const useIntersectionObserver = (
  target: Ref<Element | null>,
  callback: () => void,
  options: IntersectionObserverInit = {}
) => {
  const observer = ref<IntersectionObserver | null>(null)

  onMounted(() => {
    if (target.value) {
      observer.value = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              callback()
              observer.value?.disconnect()
            }
          })
        },
        {
          threshold: 0.1,
          ...options
        }
      )
      observer.value.observe(target.value)
    }
  })

  onUnmounted(() => {
    observer.value?.disconnect()
  })

  return observer
}

// Virtual scrolling for large lists
export const useVirtualList = <T>(
  items: Ref<T[]>,
  itemHeight: number,
  containerHeight: number
) => {
  const scrollTop = ref(0)
  const containerRef = ref<HTMLElement>()

  const visibleRange = computed(() => {
    const start = Math.floor(scrollTop.value / itemHeight)
    const end = Math.min(
      start + Math.ceil(containerHeight / itemHeight) + 1,
      items.value.length
    )
    return { start, end }
  })

  const visibleItems = computed(() => {
    const { start, end } = visibleRange.value
    return items.value.slice(start, end).map((item, index) => ({
      item,
      index: start + index
    }))
  })

  const totalHeight = computed(() => items.value.length * itemHeight)

  const offsetY = computed(() => visibleRange.value.start * itemHeight)

  const handleScroll = (event: Event) => {
    const target = event.target as HTMLElement
    scrollTop.value = target.scrollTop
  }

  return {
    containerRef,
    visibleItems,
    totalHeight,
    offsetY,
    handleScroll
  }
}

// Memory management for large datasets
export const usePagination = <T>(
  items: Ref<T[]>,
  pageSize: number = 20
) => {
  const currentPage = ref(1)
  const loading = ref(false)

  const totalPages = computed(() => Math.ceil(items.value.length / pageSize))

  const paginatedItems = computed(() => {
    const start = (currentPage.value - 1) * pageSize
    const end = start + pageSize
    return items.value.slice(0, end) // Load incrementally
  })

  const hasNextPage = computed(() => currentPage.value < totalPages.value)

  const loadNextPage = async () => {
    if (hasNextPage.value && !loading.value) {
      loading.value = true
      try {
        currentPage.value++
        await nextTick()
      } finally {
        loading.value = false
      }
    }
  }

  const reset = () => {
    currentPage.value = 1
  }

  return {
    currentPage: readonly(currentPage),
    totalPages,
    paginatedItems,
    hasNextPage,
    loading: readonly(loading),
    loadNextPage,
    reset
  }
}

// Debounced search
export const useDebouncedSearch = <T>(
  items: Ref<T[]>,
  searchFn: (item: T, query: string) => boolean,
  delay: number = 300
) => {
  const query = ref('')
  const debouncedQuery = ref('')
  const isSearching = ref(false)

  const filteredItems = computed(() => {
    if (!debouncedQuery.value) return items.value
    return items.value.filter(item => searchFn(item, debouncedQuery.value))
  })

  const debouncedUpdate = useDebounce(() => {
    debouncedQuery.value = query.value
    isSearching.value = false
  }, delay)

  watch(query, () => {
    isSearching.value = true
    debouncedUpdate()
  })

  return {
    query,
    filteredItems,
    isSearching: readonly(isSearching)
  }
}

// Cache management
export const useCache = <T>(key: string, ttl: number = 5 * 60 * 1000) => {
  const cache = new Map<string, { data: T; timestamp: number }>()

  const get = (cacheKey: string): T | null => {
    const item = cache.get(cacheKey)
    if (!item) return null

    if (Date.now() - item.timestamp > ttl) {
      cache.delete(cacheKey)
      return null
    }

    return item.data
  }

  const set = (cacheKey: string, data: T) => {
    cache.set(cacheKey, { data, timestamp: Date.now() })
  }

  const clear = (cacheKey?: string) => {
    if (cacheKey) {
      cache.delete(cacheKey)
    } else {
      cache.clear()
    }
  }

  return { get, set, clear }
}

// Image optimization
export const useImageOptimization = () => {
  const getOptimizedImageUrl = (
    url: string,
    width?: number,
    height?: number,
    quality: number = 80
  ) => {
    // This would integrate with an image optimization service
    const params = new URLSearchParams()
    if (width) params.set('w', width.toString())
    if (height) params.set('h', height.toString())
    params.set('q', quality.toString())
    
    return `${url}?${params.toString()}`
  }

  const preloadImage = (url: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve()
      img.onerror = reject
      img.src = url
    })
  }

  return {
    getOptimizedImageUrl,
    preloadImage
  }
}