import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import './Login.css'

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [resetMode, setResetMode] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetMessage, setResetMessage] = useState('')
  const navigate = useNavigate()
  const signIn = useAuthStore((state) => state.signIn)
  const resetPassword = useAuthStore((state) => state.resetPassword)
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

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setResetMessage('')
    try {
      await resetPassword(resetEmail)
      setResetMessage('Se o e-mail estiver cadastrado, você receberá instruções para redefinir sua senha.')
      setResetEmail('')
    } catch (err: any) {
      const msg = err.message || ''
      if (msg.includes('rate limit') || msg.includes('too many') || msg.includes('exceeded')) {
        setError('Você solicitou muitas redefinições de senha recentemente. Aguarde alguns minutos e tente novamente.')
      } else {
        setError(msg || 'Erro ao solicitar redefinição de senha.')
      }
    }
  }

  return (
    <div className="login__container">
      <h1 className="login__logo">Veranto</h1>
      <p className="login__subtitle">{resetMode ? 'Redefinir senha' : 'Entre na sua conta para continuar.'}</p>

      {error && (
        <div className="login__error">{error}</div>
      )}
      {resetMessage && (
        <div className="login__sucesso">{resetMessage}</div>
      )}

      <form className="login__form" onSubmit={resetMode ? handleReset : handleSubmit}>
        <div className="login__field">
          <label className="login__label">E-mail</label>
          <input
            type="email"
            required
            autoComplete="email"
            value={resetMode ? resetEmail : email}
            onChange={(e) => {
              if (resetMode) setResetEmail(e.target.value)
              else setEmail(e.target.value)
            }}
            className="login__input"
            placeholder="seu@email.com"
          />
        </div>
        {!resetMode && (
          <div className="login__field">
            <label className="login__label">Senha</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="login__input"
              placeholder="••••••••"
            />
          </div>
        )}
        <button
          type="submit"
          disabled={loading}
          className="login__button"
        >
          {loading ? 'Enviando...' : resetMode ? 'Enviar instruções' : 'Entrar'}
        </button>
      </form>

      <p className="login__footer">
        {!resetMode ? (
          <>
            Não tem conta?{' '}
            <a href="/register">Criar conta</a>
            <br />
            <button type="button" onClick={() => setResetMode(true)} style={{ background: 'none', border: 'none', color: '#31572C', cursor: 'pointer', fontSize: 13, textDecoration: 'underline', marginTop: 8, display: 'block', textAlign: 'left' }}>
              Esqueceu a senha?
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={() => setResetMode(false)} style={{ background: 'none', border: 'none', color: '#31572C', cursor: 'pointer', fontSize: 13, marginBottom: 8, display: 'block', textAlign: 'left' }}>
              ← Voltar ao login
            </button>
            Já tem conta?{' '}
            <a href="/login">Entrar</a>
          </>
        )}
      </p>
    </div>
  )
}
