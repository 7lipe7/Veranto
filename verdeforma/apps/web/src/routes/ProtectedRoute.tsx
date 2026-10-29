import { Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

interface ProtectedRouteProps {
  children: React.ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const [session, setSession] = useState<{ user: { id: string } | null } | null>(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    // Verifica sessão existente ao montar
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setChecking(false)
    })

    // Escuta mudanças de auth em tempo real (login/logout)
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setChecking(false)
    })

    return () => {
      authListener?.subscription.unsubscribe()
    }
  }, [])

  // Enquanto ainda está verificando, não renderiza nada (evita flash)
  if (checking) return null

  // Não autenticado → redireciona para login
  if (!session?.user) {
    return <Navigate to="/login" replace />
  }

  // Autenticado → renderiza os filhos (dashboard, editor, etc.)
  return <>{children}</>
}
