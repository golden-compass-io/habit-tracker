import { defineStore } from 'pinia'
import type { User } from '@supabase/supabase-js'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    loading: false,
    error: null as string | null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.user,
    userEmail: (state) => state.user?.email || null,
    userId: (state) => state.user?.id || null,
  },

  actions: {
    setUser(user: User | null) {
      this.user = user
      this.error = null
    },

    setLoading(loading: boolean) {
      this.loading = loading
    },

    setError(error: string | null) {
      this.error = error
    },

    async signUp(email: string, password: string) {
      const supabase = useSupabaseClient()
      this.setLoading(true)
      this.setError(null)

      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`
          }
        })

        if (error) {
          this.setError(error.message)
          return { success: false, error: error.message }
        }

        return { success: true, data }
      } catch (err: any) {
        this.setError(err.message || 'An unexpected error occurred')
        return { success: false, error: err.message }
      } finally {
        this.setLoading(false)
      }
    },

    async signIn(email: string, password: string) {
      const supabase = useSupabaseClient()
      this.setLoading(true)
      this.setError(null)

      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) {
          this.setError(error.message)
          return { success: false, error: error.message }
        }

        this.setUser(data.user)
        return { success: true, data }
      } catch (err: any) {
        this.setError(err.message || 'An unexpected error occurred')
        return { success: false, error: err.message }
      } finally {
        this.setLoading(false)
      }
    },

    async signInWithProvider(provider: 'google' | 'github' | 'discord') {
      const supabase = useSupabaseClient()
      this.setLoading(true)
      this.setError(null)

      try {
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider,
          options: {
            redirectTo: `${window.location.origin}/auth/callback`
          }
        })

        if (error) {
          this.setError(error.message)
          return { success: false, error: error.message }
        }

        return { success: true, data }
      } catch (err: any) {
        this.setError(err.message || 'An unexpected error occurred')
        return { success: false, error: err.message }
      } finally {
        this.setLoading(false)
      }
    },

    async signOut() {
      const supabase = useSupabaseClient()
      this.setLoading(true)
      this.setError(null)

      try {
        const { error } = await supabase.auth.signOut()

        if (error) {
          this.setError(error.message)
          return { success: false, error: error.message }
        }

        this.setUser(null)
        await navigateTo('/auth/login')
        return { success: true }
      } catch (err: any) {
        this.setError(err.message || 'An unexpected error occurred')
        return { success: false, error: err.message }
      } finally {
        this.setLoading(false)
      }
    },

    async resetPassword(email: string) {
      const supabase = useSupabaseClient()
      this.setLoading(true)
      this.setError(null)

      try {
        const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/reset-password`
        })

        if (error) {
          this.setError(error.message)
          return { success: false, error: error.message }
        }

        return { success: true, data }
      } catch (err: any) {
        this.setError(err.message || 'An unexpected error occurred')
        return { success: false, error: err.message }
      } finally {
        this.setLoading(false)
      }
    },

    async updatePassword(password: string) {
      const supabase = useSupabaseClient()
      this.setLoading(true)
      this.setError(null)

      try {
        const { data, error } = await supabase.auth.updateUser({
          password
        })

        if (error) {
          this.setError(error.message)
          return { success: false, error: error.message }
        }

        return { success: true, data }
      } catch (err: any) {
        this.setError(err.message || 'An unexpected error occurred')
        return { success: false, error: err.message }
      } finally {
        this.setLoading(false)
      }
    },

    clearError() {
      this.error = null
    }
  }
})
