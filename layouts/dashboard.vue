<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
    <!-- Sidebar -->
    <div
      class="fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <!-- Sidebar Header -->
      <div class="flex items-center justify-between h-16 px-6 border-b border-gray-200 dark:border-gray-700">
        <div class="flex items-center space-x-2">
          <div class="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
            <span class="text-white font-bold text-lg">H</span>
          </div>
          <span class="font-bold text-xl text-gray-900 dark:text-gray-100">Habits</span>
        </div>

        <button
          @click="toggleSidebar"
          class="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <XMarkIcon class="w-6 h-6" />
        </button>
      </div>

      <!-- Navigation -->
      <nav class="mt-6 px-3">
        <div class="space-y-1">
          <NuxtLink
            v-for="item in navigation"
            :key="item.name"
            :to="item.href"
            class="flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200"
            :class="isActiveRoute(item.href)
              ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 border-r-2 border-indigo-500'
              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'"
            @click="closeSidebarOnMobile"
          >
            <component :is="item.icon" class="w-5 h-5 mr-3" />
            {{ item.name }}
          </NuxtLink>
        </div>
      </nav>

      <!-- User Section -->
      <div class="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 dark:border-gray-700">
        <div class="flex items-center space-x-3 mb-3">
          <div class="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center">
            <span class="text-white text-sm font-medium">
              {{ user?.email?.charAt(0).toUpperCase() }}
            </span>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
              {{ user?.email }}
            </p>
          </div>
        </div>

        <button
          @click="handleSignOut"
          class="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
        >
          <ArrowRightOnRectangleIcon class="w-5 h-5 mr-3" />
          Sign Out
        </button>
      </div>
    </div>

    <!-- Main Content -->
    <div class="flex-1 lg:ml-0">
      <!-- Top Header -->
      <header class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div class="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
          <!-- Mobile menu button -->
          <button
            @click="toggleSidebar"
            class="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <Bars3Icon class="w-6 h-6" />
          </button>

          <!-- Page Title -->
          <div class="flex-1 lg:flex-none">
            <h1 class="text-xl font-semibold text-gray-900 dark:text-gray-100 ml-4 lg:ml-0">
              {{ currentPageTitle }}
            </h1>
          </div>

          <!-- Header Actions -->
          <div class="flex items-center space-x-4">
            <!-- Theme Toggle -->
            <button
              @click="toggleTheme"
              class="p-2 rounded-lg text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
              :title="isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'"
            >
              <SunIcon v-if="isDarkMode" class="w-5 h-5" />
              <MoonIcon v-else class="w-5 h-5" />
            </button>

            <!-- Notifications -->
            <button
              class="p-2 rounded-lg text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
            >
              <BellIcon class="w-5 h-5" />
            </button>

            <!-- Add Habit Button -->
            <button
              @click="openHabitForm"
              class="btn-primary flex items-center space-x-2"
            >
              <PlusIcon class="w-4 h-4" />
              <span class="hidden sm:inline">Add Habit</span>
            </button>
          </div>
        </div>
      </header>

      <!-- Page Content -->
      <main class="flex-1 p-4 sm:p-6 lg:p-8 pb-20 md:pb-8">
        <slot />
      </main>
    </div>

    <!-- Mobile Sidebar Overlay -->
    <div
      v-if="sidebarOpen && isMobile"
      class="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
      @click="closeSidebar"
    ></div>

    <!-- Mobile Bottom Navigation -->
    <BottomNavigation />

    <!-- Habit Form Modal -->
    <HabitFormModal />
  </div>
</template>

<script setup lang="ts">
import {
  Bars3Icon,
  XMarkIcon,
  SunIcon,
  MoonIcon,
  BellIcon,
  PlusIcon,
  ArrowRightOnRectangleIcon,
  HomeIcon,
  ChartBarIcon,
  TrophyIcon,
  Cog6ToothIcon,
  CalendarDaysIcon,
  DocumentTextIcon
} from '@heroicons/vue/24/outline'

import HabitFormModal from '../components/habits/HabitFormModal.vue'
import BottomNavigation from '../components/mobile/BottomNavigation.vue'

const { user, signOut } = useAuth()
const uiStore = useUIStore()
const habitsStore = useHabitsStore()
const route = useRoute()

const { sidebarOpen, isMobile, isDarkMode } = storeToRefs(uiStore)

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'My Habits', href: '/habits', icon: CalendarDaysIcon },
  { name: 'Templates', href: '/templates', icon: DocumentTextIcon },
  { name: 'Progress', href: '/progress', icon: ChartBarIcon },
  { name: 'Achievements', href: '/achievements', icon: TrophyIcon },
  { name: 'Settings', href: '/settings', icon: Cog6ToothIcon },
]

const currentPageTitle = computed(() => {
  const currentNav = navigation.find(item =>
    route.path === item.href || route.path.startsWith(item.href + '/')
  )
  if (route.path === '/templates') return 'Habit Templates'
  return currentNav?.name || 'Dashboard'
})

const isActiveRoute = (href: string) => {
  return route.path === href || route.path.startsWith(href + '/')
}

const toggleSidebar = () => {
  uiStore.toggleSidebar()
}

const closeSidebar = () => {
  uiStore.setSidebarOpen(false)
}

const closeSidebarOnMobile = () => {
  if (isMobile.value) {
    closeSidebar()
  }
}

const toggleTheme = () => {
  uiStore.toggleDarkMode()
}

const openHabitForm = () => {
  habitsStore.openForm()
}

const handleSignOut = async () => {
  await signOut()
}

// Close sidebar when clicking outside on mobile
onMounted(() => {
  const handleEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && sidebarOpen.value) {
      closeSidebar()
    }
  }

  document.addEventListener('keydown', handleEscape)

  onUnmounted(() => {
    document.removeEventListener('keydown', handleEscape)
  })
})
</script>
