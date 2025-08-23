<template>
  <div class="space-y-4">
    <!-- Time Range Selector -->
    <div class="flex items-center justify-between">
      <div class="flex items-center space-x-2">
        <button
          v-for="range in timeRanges"
          :key="range.key"
          @click="selectedRange = range.key"
          class="px-3 py-1 text-sm rounded-lg transition-colors duration-200"
          :class="selectedRange === range.key
            ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400'
            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'"
        >
          {{ range.label }}
        </button>
      </div>
      
      <div class="text-sm text-gray-500 dark:text-gray-400">
        {{ chartData.datasets[0]?.data?.length || 0 }} days
      </div>
    </div>

    <!-- Chart Container -->
    <div class="relative h-64">
      <canvas
        ref="chartCanvas"
        class="w-full h-full"
      ></canvas>
      
      <!-- Loading State -->
      <div
        v-if="loading"
        class="absolute inset-0 flex items-center justify-center bg-white dark:bg-gray-800 bg-opacity-80"
      >
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
      
      <!-- Empty State -->
      <div
        v-if="!loading && (!chartData.datasets[0] || chartData.datasets[0].data.length === 0)"
        class="absolute inset-0 flex flex-col items-center justify-center text-gray-500 dark:text-gray-400"
      >
        <ChartBarIcon class="w-12 h-12 mb-2" />
        <p class="text-sm">No data available for this period</p>
      </div>
    </div>

    <!-- Chart Legend/Stats -->
    <div class="grid grid-cols-3 gap-4 text-center">
      <div>
        <div class="text-lg font-semibold text-green-600 dark:text-green-400">
          {{ completedDays }}
        </div>
        <div class="text-xs text-gray-500 dark:text-gray-400">Completed</div>
      </div>
      <div>
        <div class="text-lg font-semibold text-yellow-600 dark:text-yellow-400">
          {{ partialDays }}
        </div>
        <div class="text-xs text-gray-500 dark:text-gray-400">Partial</div>
      </div>
      <div>
        <div class="text-lg font-semibold text-gray-600 dark:text-gray-400">
          {{ missedDays }}
        </div>
        <div class="text-xs text-gray-500 dark:text-gray-400">Missed</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Chart, registerables } from 'chart.js'
import { ChartBarIcon } from '@heroicons/vue/24/outline'
import { format, subDays, startOfDay } from 'date-fns'

Chart.register(...registerables)

interface Props {
  habitId: string
}

const props = defineProps<Props>()

const { habits, habitLogs } = useHabits()
const { isDarkMode } = storeToRefs(useUIStore())

const chartCanvas = ref<HTMLCanvasElement>()
let chartInstance: Chart | null = null

const loading = ref(false)
const selectedRange = ref<'7d' | '30d' | '90d'>('30d')

const timeRanges = [
  { key: '7d' as const, label: '7 Days', days: 7 },
  { key: '30d' as const, label: '30 Days', days: 30 },
  { key: '90d' as const, label: '90 Days', days: 90 }
]

// Find the habit
const habit = computed(() => 
  habits.value.find(h => h.id === props.habitId)
)

// Get current time range
const currentRange = computed(() => 
  timeRanges.find(r => r.key === selectedRange.value) || timeRanges[1]
)

// Prepare chart data
const chartData = computed(() => {
  if (!habit.value) {
    return { labels: [], datasets: [] }
  }

  const days = currentRange.value.days
  const endDate = new Date()
  const startDate = subDays(endDate, days - 1)
  
  const labels: string[] = []
  const data: number[] = []
  const backgroundColors: string[] = []
  const borderColors: string[] = []
  
  for (let i = 0; i < days; i++) {
    const currentDate = subDays(endDate, days - 1 - i)
    const dateStr = format(currentDate, 'yyyy-MM-dd')
    
    labels.push(format(currentDate, 'MMM dd'))
    
    // Find log entry for this date
    const logEntry = habitLogs.value.find(
      log => log.habit_id === props.habitId && log.date === dateStr
    )
    
    const value = logEntry?.value || 0
    data.push(value)
    
    // Color coding based on completion
    if (value >= habit.value.target_value) {
      backgroundColors.push('rgba(34, 197, 94, 0.8)')
      borderColors.push('rgba(34, 197, 94, 1)')
    } else if (value > 0) {
      backgroundColors.push('rgba(251, 191, 36, 0.8)')
      borderColors.push('rgba(251, 191, 36, 1)')
    } else {
      backgroundColors.push('rgba(156, 163, 175, 0.4)')
      borderColors.push('rgba(156, 163, 175, 0.8)')
    }
  }
  
  return {
    labels,
    datasets: [{
      label: habit.value.unit,
      data,
      backgroundColor: backgroundColors,
      borderColor: borderColors,
      borderWidth: 1,
      borderRadius: 4,
      borderSkipped: false
    }]
  }
})

// Chart stats
const completedDays = computed(() => {
  if (!habit.value || !chartData.value.datasets[0]) return 0
  return chartData.value.datasets[0].data.filter(value => 
    value >= habit.value!.target_value
  ).length
})

const partialDays = computed(() => {
  if (!habit.value || !chartData.value.datasets[0]) return 0
  return chartData.value.datasets[0].data.filter(value => 
    value > 0 && value < habit.value!.target_value
  ).length
})

const missedDays = computed(() => {
  if (!chartData.value.datasets[0]) return 0
  return chartData.value.datasets[0].data.filter(value => value === 0).length
})

// Chart options
const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      backgroundColor: isDarkMode.value ? '#374151' : '#ffffff',
      titleColor: isDarkMode.value ? '#f9fafb' : '#111827',
      bodyColor: isDarkMode.value ? '#f9fafb' : '#111827',
      borderColor: isDarkMode.value ? '#6b7280' : '#e5e7eb',
      borderWidth: 1,
      callbacks: {
        title: (context: any) => {
          return context[0]?.label || ''
        },
        label: (context: any) => {
          const value = context.raw
          const target = habit.value?.target_value || 0
          const unit = habit.value?.unit || ''
          
          let status = 'Not completed'
          if (value >= target) status = 'Completed'
          else if (value > 0) status = 'Partial'
          
          return [
            `${value} ${unit}`,
            `Target: ${target} ${unit}`,
            `Status: ${status}`
          ]
        }
      }
    }
  },
  scales: {
    x: {
      grid: {
        color: isDarkMode.value ? '#374151' : '#f3f4f6'
      },
      ticks: {
        color: isDarkMode.value ? '#9ca3af' : '#6b7280',
        maxRotation: 45
      }
    },
    y: {
      beginAtZero: true,
      grid: {
        color: isDarkMode.value ? '#374151' : '#f3f4f6'
      },
      ticks: {
        color: isDarkMode.value ? '#9ca3af' : '#6b7280'
      }
    }
  },
  elements: {
    bar: {
      borderRadius: 4
    }
  }
}))

// Initialize chart
const initChart = () => {
  if (!chartCanvas.value) return
  
  // Destroy existing chart
  if (chartInstance) {
    chartInstance.destroy()
  }
  
  chartInstance = new Chart(chartCanvas.value, {
    type: 'bar',
    data: chartData.value,
    options: chartOptions.value
  })
}

// Update chart when data changes
watch([chartData, chartOptions], () => {
  if (chartInstance) {
    chartInstance.data = chartData.value
    chartInstance.options = chartOptions.value
    chartInstance.update('none')
  }
}, { deep: true })

// Watch for range changes
watch(selectedRange, () => {
  nextTick(() => {
    initChart()
  })
})

// Initialize on mount
onMounted(() => {
  nextTick(() => {
    initChart()
  })
})

// Cleanup on unmount
onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
  }
})
</script>