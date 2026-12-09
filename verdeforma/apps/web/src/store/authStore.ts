import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { AuthChangeEvent, Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

type User = {
  id: string
  email: string | null
  name: string | null
}

interface AuthState {
  user: User | null
  loading: boolean
  setUser: (user: User | null) => void
  setLoading: (loading: boolean) => void
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, name: string) => Promise<void>
  signOut: () => Promise<void>
  restoreSession: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  rateLimitError: boolean
  rateLimitUntil: number | null
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      loading: true,
      rateLimitError: false,
      rateLimitUntil: null,

      setUser: (user) => set({ user }),
      setLoading: (loading) => set({ loading }),

      signIn: async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
        if (data.user) {
          set({
            user: {
              id: data.user.id,
              email: data.user.email ?? null,
              name: (data.user.user_metadata?.name as string | null) ?? null,
            },
          })
        }
      },

      signUp: async (email, password, name) => {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name },
          },
        })
        if (error) throw error
        // Se o seu projeto Supabase estiver com "Email Confirmations" ligado,
        // o usuário recebe um e-mail para confirmar antes de fazer login.
      },

      signOut: async () => {
        await supabase.auth.signOut()
        set({ user: null })
        // Limpa dados locais (IndexedDB) para não vazar para o próximo usuário no mesmo dispositivo
        try {
          const { clearDatabase } = await import('@/lib/idb')
          await clearDatabase()
        } catch (err) {
          console.error('Erro ao limpar banco local no logout:', err)
        }
      },

      resetPassword: async (email) => {
        const configuredSiteUrl = import.meta.env.VITE_SITE_URL?.trim()
        const pointsToLocalhost =
          configuredSiteUrl &&
          /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?:\/|$)/i.test(configuredSiteUrl)
        const siteUrl =
          import.meta.env.PROD && pointsToLocalhost
            ? window.location.origin
            : configuredSiteUrl || window.location.origin
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: new URL('/reset-password', siteUrl).toString(),
        })
        if (error) {
          // Rate limit do Supabase: muitos e-mails para o mesmo usuário ou limite global do projeto
          if (error.message?.includes('rate limit') || error.message?.includes('too many')) {
            set({ rateLimitError: true, rateLimitUntil: Date.now() + 120_000 })
          }
          throw error
        }
      },

      restoreSession: async () => {
        const { data: sessionData } = await supabase.auth.getSession()
        if (sessionData.session?.user) {
          set({
            user: {
              id: sessionData.session.user.id,
              email: sessionData.session.user.email ?? null,
              name: (sessionData.session.user.user_metadata?.name as string | null) ?? null,
            },
          })
        }
        set({ loading: false })
      },
    }),
    {
      name: 'verdeforma-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user }),
    }
  )
)

export function listenToAuthChanges() {
  supabase.auth.onAuthStateChange(
    (event: AuthChangeEvent, session: Session | null) => {
      const store = useAuthStore.getState()
      if (event === 'SIGNED_IN' && session?.user) {
        store.setUser({
          id: session.user.id,
          email: session.user.email ?? null,
          name: (session.user.user_metadata?.name as string | null) ?? null,
        })
      } else if (event === 'SIGNED_OUT') {
        store.setUser(null)
      }
    }
  )
}