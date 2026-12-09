import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import './ResetPassword.css'

type ResetPasswordState = {
  password: string
  confirmPassword: string
  loading: boolean
  error: string | null
  success: boolean
}

export function ResetPassword() {
  const navigate = useNavigate()
  const [state, setState] = useState<ResetPasswordState>({
    password: '',
    confirmPassword: '',
    loading: false,
    error: null,
    success: false,
  })

  const { password, setPassword } = state
  const { confirmPassword, setConfirmPassword } = state
  const { loading, setLoading } = state
  const { error, setError } = state
  const { success, setSuccess } = state

  useEffect(() => {
    // O Supabase redireciona para esta página com os tokens de recuperação na URL
    // (query params ou hash). Definimos a sessão para permitir updateUser.
    const params = new URLSearchParams(window.location.search)
    const accessToken = params.get('access_token') || params.get('accessToken')
    const refreshToken = params.get('refresh_token') || params.get('refreshToken')

    if (accessToken && refreshToken) {
      supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken }).catch((err) => {
        console.warn('Não foi possível definir sessão de recuperação:', err.message)
      })
    }

    // Também suporta hash (ex: #access_token=...)
    const hash = window.location.hash
    if (hash && hash.includes('access_token=')) {
      const hashParams = new URLSearchParams(hash.replace('#', ''))
      const hAccess = hashParams.get('access_token')
      const hRefresh = hashParams.get('refresh_token')
      if (hAccess && hRefresh) {
        supabase.auth.setSession({ access_token: hAccess, refresh_token: hRefresh }).catch((err) => {
          console.warn('Não foi possível definir sessão de recuperação via hash:', err.message)
        })
      }
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!password || password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.')
      return
    }

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.')
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      setSuccess(true)
      setTimeout(() => {
        navigate('/login', { replace: true })
      }, 2000)
    } catch (err: any) {
      setError(err.message || 'Erro ao redefinir senha. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="reset__container">
        <h1 className="reset__logo">Veranto</h1>
        <p className="reset__subtitle">Sua senha foi redefinida com sucesso.</p>
        <p className="reset__message">Redirecionando para o login em instantes...</p>
      </div>
    )
  }

  return (
    <div className="reset__container">
      <h1 className="reset__logo">Veranto</h1>
      <p className="reset__subtitle">Crie uma nova senha</p>

      <form className="reset__form" onSubmit={handleSubmit}>
        <div className="reset__field">
          <label className="reset__label">Nova senha</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="reset__input"
            placeholder="••••••••"
          />
        </div>
        <div className="reset__field">
          <label className="reset__label">Confirme a senha</label>
          <input
            type="password"
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="reset__input"
            placeholder="••••••••"
          />
        </div>
        <button type="submit" disabled={loading} className="reset__button">
          {loading ? 'Alterando...' : 'Alterar senha'}
        </button>
      </form>

      <p className="reset__footer">
        Já tem conta?{' '}
        <a href="/login">Entrar</a>
      </p>
    </div>
  )
}
