import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import './Login.css'

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const signIn = useAuthStore((state) => state.signIn)
  const loading = useAuthStore((state) => state.loading)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      await signIn(email, password)
      navigate('/dashboard', { replace: true })
    } catch (err: any) {
      setError(err.message || 'Erro ao entrar. Verifique seus dados.')
    }
  }

  return (
    <div className="login__container">
      <h1 className="login__logo">Veranto</h1>
      <p className="login__subtitle">Entre na sua conta para continuar.</p>

      {error && (
        <div className="login__error">{error}</div>
      )}

      <form className="login__form" onSubmit={handleSubmit}>
        <div className="login__field">
          <label className="login__label">E-mail</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="login__input"
            placeholder="seu@email.com"
          />
        </div>
        <div className="login__field">
          <label className="login__label">Senha</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="login__input"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="login__button"
        >
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <p className="login__footer">
        Não tem conta?{' '}
        <a href="/register">Criar conta</a>
      </p>
    </div>
  )
}
