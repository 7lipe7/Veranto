import { create } from 'zustand'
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
  signUp: (email: string, password: string, name: string) => Promise<Awaited<ReturnType<typeof supabase.auth.signUp>>['data']>
  signOut: () => Promise<void>
  restoreSession: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  (set) => ({
    user: null,
    loading: true,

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
      return signUpWithRetry(email, password, name)
    },

    signOut: async () => {
      await supabase.auth.signOut()
      set({ user: null })
      // Limpa dados locais (IndexedDB) para não vazar para o próximo usuário no mesmo dispositivo
      try {
        const { clearDatabase } = await import('@/lib/idb')
        await clearDatabase()
      } catch {
        // Logout should still complete if local database cleanup fails.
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
      if (error) throw error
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
  })
)

/**
 * Aguarda um determinado número de milissegundos.
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Verifica se um erro do Supabase é um erro temporário (5xx) que pode ser
 * repetido com segurança, incluindo rate limits de e-mail (429) e
 * falhas de serviço (503).
 */
function isRetryableAuthError(error: any): boolean {
  if (!error) return false
  // AuthRetryableFetchError ou status 5xx / 429 são retryáveis
  if (error.name === 'AuthRetryableFetchError') return true
  if (typeof error.status === 'number' && error.status >= 500) return true
  if (error.status === 429) return true
  const message = String(error?.message ?? '').toLowerCase()
  return (
    message.includes('rate limit') ||
    message.includes('too many requests') ||
    message.includes('temporarily unavailable') ||
    message.includes('service unavailable')
  )
}

/**
 * Cadastra um usuário com retry exponencial para erros temporários do Supabase
 * (ex.: HTTP 503, rate limit de e-mail). Tenta até 3 vezes com backoff.
 */
async function signUpWithRetry(
  email: string,
  password: string,
  name: string,
  maxAttempts = 3
): Promise<Awaited<ReturnType<typeof supabase.auth.signUp>>['data']> {
  let lastError: any = null

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name },
        },
      })
      if (error) throw error
      return data
    } catch (error: any) {
      lastError = error
      // Se for a última tentativa ou o erro não for retryável, lança o erro
      if (attempt === maxAttempts || !isRetryableAuthError(error)) {
        throw error
      }
      // Backoff exponencial: 1s, 2s, 4s...
      await sleep(Math.pow(2, attempt - 1) * 1000)
    }
  }

  throw lastError
}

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
