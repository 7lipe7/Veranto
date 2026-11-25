import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import './Register.css'

export function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const signUp = useAuthStore((state) => state.signUp)
  const loading = useAuthStore((state) => state.loading)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      await signUp(email, password, name)
      navigate('/dashboard', { replace: true })
    } catch (err: any) {
      setError(err.message || 'Erro ao criar conta. Tente novamente.')
    }
  }

  return (
    <div className="register__container">
      <h1 className="register__logo">Criar conta</h1>
      <p className="register__subtitle">Preencha os dados para começar a usar o VerdeForma.</p>

      {error && (
        <div className="register__error">{error}</div>
      )}

      <form className="register__form" onSubmit={handleSubmit}>
        <div className="register__field">
          <label className="register__label">Nome completo</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="register__input"
            placeholder="Seu nome"
          />
        </div>
        <div className="register__field">
          <label className="register__label">E-mail</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="register__input"
            placeholder="seu@email.com"
          />
        </div>
        <div className="register__field">
          <label className="register__label">Senha</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="register__input"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="register__button"
        >
          {loading ? 'Criando...' : 'Criar conta'}
        </button>
      </form>

      <p className="register__footer">
        Já tem conta?{' '}
        <a href="/login">Entrar</a>
      </p>
    </div>
  )
}