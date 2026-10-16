
import './App.css'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { listenToAuthChanges } from '@/store/authStore'
import { useAuthStore } from '@/store/authStore'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { Login } from '@/features/auth/Login'
import { Register } from '@/features/auth/Register'

function DashboardPlaceholder() {
  const { user, signOut } = useAuthStore()
  return (
    <div style={{ padding: 24, textAlign: 'center' }}>
      <h1>Dashboard</h1>
      <p>Bem-vindo, {user?.email ?? 'usuário'}</p>
      <p style={{ marginTop: 12, fontSize: 14, color: '#666' }}>
        Aqui aparecerão seus projetos em breve.
      </p>
      <button
        onClick={() => signOut()}
        style={{
          marginTop: 20,
          padding: '8 16',
          background: '#aa3bff',
          color: '#fff',
          border: 'none',
          borderRadius: 6,
          fontWeight: 600,
          cursor: 'pointer',
          fontSize: 14,
        }}
      >
        Sair
      </button>
    </div>
  )
}

function App() {
  const restoreSession = useAuthStore((state) => state.restoreSession)

  useEffect(() => {
    restoreSession()
    listenToAuthChanges()
  }, [restoreSession])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPlaceholder />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
