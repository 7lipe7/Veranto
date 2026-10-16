import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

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
    <div style={{ padding: '40px 20px', maxWidth: 400, margin: '0 auto' }}>
      <h1>VerdeForma</h1>
      <p>Entre na sua conta para continuar.</p>

      {error && (
        <div
          style={{
            color: 'red',
            marginBottom: 16,
            padding: 8,
            background: '#ffe5e5',
            borderRadius: 4,
            fontSize: 14,
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 12 }}>
          <label
            style={{ display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 14 }}
          >
            E-mail
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              width: '100%',
              padding: 10,
              borderRadius: 6,
              border: '1px solid #ccc',
              boxSizing: 'border-box',
              fontSize: 14,
            }}
          />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label
            style={{ display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 14 }}
          >
            Senha
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              width: '100%',
              padding: 10,
              borderRadius: 6,
              border: '1px solid #ccc',
              boxSizing: 'border-box',
              fontSize: 14,
            }}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: 12,
            background: '#aa3bff',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
            fontSize: 14,
          }}
        >
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <p
        style={{
          marginTop: 16,
          fontSize: 14,
          textAlign: 'center',
        }}
      >
        Não tem conta?{' '}
        <a
          href="/register"
          style={{ color: '#aa3bff', textDecoration: 'none' }}
        >
          Criar conta
        </a>
      </p>
    </div>
  )
}