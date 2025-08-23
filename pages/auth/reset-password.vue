<template>
  <div class="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
    <div class="max-w-md w-full">
      <div class="card p-8">
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Reset Password
          </h1>
          <p class="text-gray-600 dark:text-gray-400">
            Enter your new password below
          </p>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-6">
          <div>
            <label for="password" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              New password
            </label>
            <input
              id="password"
              v-model="form.password"
              type="password"
              required
              autocomplete="new-password"
              class="input-field"
              placeholder="Enter your new password"
              :disabled="loading"
              @input="validatePassword"
            />
            
            <!-- Password strength indicator -->
            <div v-if="form.password" class="mt-2 space-y-1">
              <div class="text-xs text-gray-600 dark:text-gray-400">Password strength:</div>
              <div class="grid grid-cols-4 gap-1">
                <div
                  v-for="(segment, index) in 4"
                  :key="index"
                  class="h-1 rounded-full"
                  :class="getPasswordStrengthColor(index)"
                ></div>
              </div>
              <div class="text-xs space-y-1">
                <div
                  v-for="requirement in passwordRequirements"
                  :key="requirement.label"
                  class="flex items-center"
                  :class="requirement.met ? 'text-green-600' : 'text-gray-400'"
                >
                  <svg
                    class="w-3 h-3 mr-1"
                    :class="requirement.met ? 'text-green-600' : 'text-gray-400'"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      v-if="requirement.met"
                      fill-rule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clip-rule="evenodd"
                    />
                    <circle v-else cx="10" cy="10" r="1"/>
                  </svg>
                  {{ requirement.label }}
                </div>
              </div>
            </div>
          </div>

          <div>
            <label for="confirmPassword" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Confirm new password
            </label>
            <input
              id="confirmPassword"
              v-model="form.confirmPassword"
              type="password"
              required
              autocomplete="new-password"
              class="input-field"
              placeholder="Confirm your new password"
              :disabled="loading"
            />
            <div v-if="form.confirmPassword && !passwordsMatch" class="mt-1 text-sm text-red-600">
              Passwords don't match
            </div>
          </div>

          <div v-if="error" class="text-red-600 text-sm text-center">
            {{ error }}
          </div>

          <button
            type="submit"
            :disabled="loading || !isFormValid"
            class="btn-primary w-full py-3 text-lg"
          >
            <span v-if="loading" class="flex items-center justify-center">
              <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Updating password...
            </span>
            <span v-else>Update Password</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: false,
  auth: false
})

const { updatePassword, loading, error, clearError } = useAuth()
const { validatePassword: checkPassword } = useUtils()

const form = ref({
  password: '',
  confirmPassword: ''
})

const passwordValidation = ref({
  isValid: false,
  hasMinLength: false,
  hasUppercase: false,
  hasLowercase: false,
  hasNumbers: false,
  hasSymbols: false
})

const passwordRequirements = computed(() => [
  { label: 'At least 8 characters', met: passwordValidation.value.hasMinLength },
  { label: 'One uppercase letter', met: passwordValidation.value.hasUppercase },
  { label: 'One lowercase letter', met: passwordValidation.value.hasLowercase },
  { label: 'One number', met: passwordValidation.value.hasNumbers }
])

const passwordsMatch = computed(() => 
  form.value.password === form.value.confirmPassword
)

const isFormValid = computed(() =>
  passwordValidation.value.isValid && passwordsMatch.value
)

const validatePassword = () => {
  passwordValidation.value = checkPassword(form.value.password)
}

const getPasswordStrengthColor = (index: number) => {
  const strength = [
    passwordValidation.value.hasMinLength,
    passwordValidation.value.hasUppercase,
    passwordValidation.value.hasLowercase,
    passwordValidation.value.hasNumbers
  ].filter(Boolean).length

  if (index < strength) {
    if (strength <= 1) return 'bg-red-500'
    if (strength <= 2) return 'bg-yellow-500'
    if (strength <= 3) return 'bg-blue-500'
    return 'bg-green-500'
  }
  return 'bg-gray-200 dark:bg-gray-700'
}

const handleSubmit = async () => {
  if (!isFormValid.value) return
  
  clearError()
  const result = await updatePassword(form.value.password)
  
  if (result.success) {
    const uiStore = useUIStore()
    uiStore.showSuccess('Password updated successfully!')
    
    // Redirect to dashboard
    await navigateTo('/dashboard')
  }
}

// Clear error when component unmounts
onUnmounted(() => {
  clearError()
})
</script>