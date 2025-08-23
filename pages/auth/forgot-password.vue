<template>
  <div class="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
    <div class="max-w-md w-full">
      <div class="card p-8">
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Forgot Password?
          </h1>
          <p class="text-gray-600 dark:text-gray-400">
            Enter your email and we'll send you a reset link
          </p>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-6">
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Email address
            </label>
            <input
              id="email"
              v-model="form.email"
              type="email"
              required
              autocomplete="email"
              class="input-field"
              placeholder="Enter your email"
              :disabled="loading || emailSent"
            />
          </div>

          <div v-if="error" class="text-red-600 text-sm text-center">
            {{ error }}
          </div>

          <div v-if="emailSent" class="text-green-600 text-sm text-center">
            Password reset email sent! Check your inbox and follow the instructions.
          </div>

          <button
            type="submit"
            :disabled="loading || emailSent"
            class="btn-primary w-full py-3 text-lg"
          >
            <span v-if="loading" class="flex items-center justify-center">
              <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Sending reset email...
            </span>
            <span v-else-if="emailSent">Email Sent</span>
            <span v-else>Send Reset Email</span>
          </button>
        </form>

        <div class="mt-8 text-center">
          <NuxtLink
            to="/auth/login"
            class="text-sm text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            ← Back to sign in
          </NuxtLink>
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

const { resetPassword, loading, error, clearError } = useAuth()

const form = ref({
  email: ''
})

const emailSent = ref(false)

const handleSubmit = async () => {
  clearError()
  const result = await resetPassword(form.value.email)
  
  if (result.success) {
    emailSent.value = true
  }
}

// Clear error when component unmounts
onUnmounted(() => {
  clearError()
})
</script>