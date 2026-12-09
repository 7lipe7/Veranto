import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { listenToAuthChanges } from '@/store/authStore'
import { useAuthStore } from '@/store/authStore'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { Login } from '@/features/auth/Login'
import { Register } from '@/features/auth/Register'
import { ResetPassword } from '@/features/auth/ResetPassword'
import { Profile } from '@/features/auth/Profile'
import { Dashboard } from '@/features/dashboard/Dashboard'
import { NewProject } from '@/features/project/NewProject'
import { Editor } from '@/features/editor/editor'
import { ProjectShow } from '@/features/project/ProjectShow'

function App() {
  const restoreSession = useAuthStore((state) => state.restoreSession)

  useEffect(() => {
    restoreSession()
    listenToAuthChanges()
  }, [restoreSession])

  return (
    <BrowserRouter>
      <div style={{ width: '100%', height: '100%', minHeight: '100dvh', backgroundColor: '#fff' }}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/projects/new" element={<ProtectedRoute><NewProject /></ProtectedRoute>} />
          <Route path="/projects/:projectId" element={<ProtectedRoute><ProjectShow /></ProtectedRoute>} />
          <Route path="/editor/:projectId" element={<ProtectedRoute><Editor /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
