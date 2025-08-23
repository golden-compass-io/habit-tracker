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
      <p class="text-sm">No category data available</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Chart, registerables } from 'chart.js'
import { ChartBarIcon } from '@heroicons/vue/24/outline'
import { useHabits } from '../../composables/useHabits'
import { useUIStore } from '../../stores/ui'

Chart.register(...registerables)

interface Props {
  timeRange: '7d' | '30d' | '90d'
}

const props = defineProps<Props>()

const { activeHabits, habitLogs, categories, getHabitCompletionRate } = useHabits()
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
  
  // Group habits by category
  const categoryData = categories.value.map(category => {
    const categoryHabits = activeHabits.value.filter(habit => habit.category_id === category.id)
    
    if (categoryHabits.length === 0) {
      return {
        category: category.name,
        completionRate: 0,
        color: category.color,
        habitCount: 0
      }
    }
    
    const totalCompletion = categoryHabits.reduce((sum, habit) => 
      sum + getHabitCompletionRate(habit.id, days), 0
    )
    
    return {
      category: category.name,
      completionRate: Math.round(totalCompletion / categoryHabits.length),
      color: category.color,
      habitCount: categoryHabits.length
    }
  }).filter(data => data.habitCount > 0) // Only show categories with habits

  // Add "Uncategorized" if there are habits without categories
  const uncategorizedHabits = activeHabits.value.filter(habit => !habit.category_id)
  if (uncategorizedHabits.length > 0) {
    const totalCompletion = uncategorizedHabits.reduce((sum, habit) => 
      sum + getHabitCompletionRate(habit.id, days), 0
    )
    
    categoryData.push({
      category: 'Uncategorized',
      completionRate: Math.round(totalCompletion / uncategorizedHabits.length),
      color: '#6b7280',
      habitCount: uncategorizedHabits.length
    })
  }

  const labels = categoryData.map(data => data.category)
  const data = categoryData.map(data => data.completionRate)
  const backgroundColors = categoryData.map(data => data.color + '80') // Add transparency
  const borderColors = categoryData.map(data => data.color)
  
  return {
    labels,
    datasets: [{
      label: 'Completion Rate (%)',
      data,
      backgroundColor: backgroundColors,
      borderColor: borderColors,
      borderWidth: 1,
      borderRadius: 4
    }]
  }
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
          const categoryName = chartData.value.labels[context.dataIndex]
          const categoryInfo = categories.value.find(c => c.name === categoryName)
          const habitCount = categoryInfo 
            ? activeHabits.value.filter(h => h.category_id === categoryInfo.id).length
            : activeHabits.value.filter(h => !h.category_id).length
          
          return [
            `Completion Rate: ${context.raw}%`,
            `Habits in category: ${habitCount}`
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
      max: 100,
      grid: {
        color: isDarkMode.value ? '#374151' : '#f3f4f6'
      },
      ticks: {
        color: isDarkMode.value ? '#9ca3af' : '#6b7280',
        callback: (value: any) => `${value}%`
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