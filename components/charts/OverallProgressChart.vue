<template>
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
      v-if="!loading && chartData.datasets.length === 0"
      class="absolute inset-0 flex flex-col items-center justify-center text-gray-500 dark:text-gray-400"
    >
      <ChartBarIcon class="w-12 h-12 mb-2" />
      <p class="text-sm">No progress data available</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Chart, registerables } from 'chart.js'
import { ChartBarIcon } from '@heroicons/vue/24/outline'
import { format, subDays } from 'date-fns'
import { useHabits } from '../../composables/useHabits'
import { useUIStore } from '../../stores/ui'

Chart.register(...registerables)

interface Props {
  timeRange: '7d' | '30d' | '90d'
}

const props = defineProps<Props>()

const { activeHabits, habitLogs } = useHabits()
const { isDarkMode } = storeToRefs(useUIStore())

const chartCanvas = ref<HTMLCanvasElement>()
let chartInstance: Chart | null = null
const loading = ref(false)

const timeRangeMap = {
  '7d': 7,
  '30d': 30,
  '90d': 90
}

// Prepare chart data
const chartData = computed(() => {
  const days = timeRangeMap[props.timeRange]
  const endDate = new Date()
  
  const labels: string[] = []
  const completedData: number[] = []
  const totalData: number[] = []
  
  for (let i = 0; i < days; i++) {
    const currentDate = subDays(endDate, days - 1 - i)
    const dateStr = format(currentDate, 'yyyy-MM-dd')
    
    labels.push(format(currentDate, 'MMM dd'))
    
    // Count completions for this date
    const dayLogs = habitLogs.value.filter(log => log.date === dateStr)
    const completedCount = dayLogs.filter(log => {
      const habit = activeHabits.value.find(h => h.id === log.habit_id)
      return habit && log.value >= habit.target_value
    }).length
    
    completedData.push(completedCount)
    totalData.push(activeHabits.value.length)
  }
  
  return {
    labels,
    datasets: [
      {
        label: 'Completed',
        data: completedData,
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
        borderColor: 'rgba(34, 197, 94, 1)',
        borderWidth: 1,
        borderRadius: 4
      },
      {
        label: 'Total',
        data: totalData,
        backgroundColor: 'rgba(156, 163, 175, 0.4)',
        borderColor: 'rgba(156, 163, 175, 0.8)',
        borderWidth: 1,
        borderRadius: 4
      }
    ]
  }
})

// Chart options
const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      position: 'top' as const,
      labels: {
        color: isDarkMode.value ? '#f9fafb' : '#111827',
        usePointStyle: true,
        padding: 20
      }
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
          const total = chartData.value.datasets[1].data[context.dataIndex]
          const percentage = total > 0 ? Math.round((value / total) * 100) : 0
          
          return `${context.dataset.label}: ${value}/${total} (${percentage}%)`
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
        color: isDarkMode.value ? '#9ca3af' : '#6b7280',
        stepSize: 1
      }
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

// Watch for time range changes
watch(() => props.timeRange, () => {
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