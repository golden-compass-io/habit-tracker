export const useAuth = () => {
  const supabase = useSupabaseClient()
  const user = useSupabaseUser()
  const authStore = useAuthStore()

  // Initialize auth state
  watchEffect(() => {
    if (user.value) {
      authStore.setUser(user.value)
    } else {
      authStore.setUser(null)
    }
  })

  const signUp = async (email: string, password: string) => {
    return await authStore.signUp(email, password)
  }

  const signIn = async (email: string, password: string) => {
    return await authStore.signIn(email, password)
  }

  const signInWithProvider = async (provider: 'google' | 'github' | 'discord') => {
    return await authStore.signInWithProvider(provider)
  }

  const signOut = async () => {
    return await authStore.signOut()
  }

  const resetPassword = async (email: string) => {
    return await authStore.resetPassword(email)
  }

  const updatePassword = async (password: string) => {
    return await authStore.updatePassword(password)
  }

  return {
    user: readonly(toRef(authStore, 'user')),
    loading: readonly(toRef(authStore, 'loading')),
    error: readonly(toRef(authStore, 'error')),
    isAuthenticated: computed(() => authStore.isAuthenticated),
    userEmail: computed(() => authStore.userEmail),
    userId: computed(() => authStore.userId),
    signUp,
    signIn,
    signInWithProvider,
    signOut,
    resetPassword,
    updatePassword,
    clearError: authStore.clearError
  }
}