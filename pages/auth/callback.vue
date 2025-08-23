<template>
  <div class="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
    <div class="max-w-md w-full">
      <div class="card p-8 text-center">
        <div class="mb-6">
          <svg
            class="animate-spin h-12 w-12 text-indigo-600 mx-auto"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              class="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="4"
            ></circle>
            <path
              class="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        </div>

        <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Completing sign in...
        </h1>

        <p class="text-gray-600 dark:text-gray-400">
          Please wait while we verify your credentials.
        </p>

        <div v-if="error" class="mt-4 text-red-600 text-sm">
          {{ error }}

          <div class="mt-4">
            <NuxtLink
              to="/auth/login"
              class="btn-primary inline-block"
            >
              Try Again
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: false,
  auth: false
})

const supabase = useSupabaseClient()
const router = useRouter()

const error = ref<string | null>(null)

onMounted(async () => {
  try {
    // Handle the OAuth callback
    const { data, error: authError } = await supabase.auth.getSession()

    if (authError) {
      console.error('Auth callback error:', authError)
      error.value = authError.message
      return
    }

    if (data.session) {
      // Successfully authenticated
      await navigateTo('/dashboard')
    } else {
      // No session found, redirect to login
      await navigateTo('/auth/login')
    }
  } catch (err: any) {
    console.error('Callback processing error:', err)
    error.value = 'An unexpected error occurred during sign in.'
  }
})
</script>
