import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useEffect, useState } from '@/lib/supabase'
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import type { Section } from 'lucide-react';
import { react } from '@vitejs/plugin-react';
import { Session } from '@supabase/supabase-js';


interface ProtectedRouteProps {
  children: react.ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const [Session, setSession] = useState<{ user: { id: string } | null } | null>(null)
  const [checking, setChecking] = useState(true)
}

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuthStore()
  const location = useLocation()

  if (loading) {
    return <div style={{ padding: 20, textAlign: 'center' }}>Carregando sessão...</div>
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <>{children}</>
}