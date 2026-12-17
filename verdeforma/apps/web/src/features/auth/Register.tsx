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

    // Valida o formato do e-mail antes de cadastrar
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError('Por favor, insira um e-mail válido.')
      return
    }

    try {
      const data = await signUp(email, password, name)

      console.log('[Register] signUp response:', data)

      // Só considera sucesso se o Supabase retornou um usuário com id válido
      if (data?.user?.id) {
        alert(
          `Conta criada com sucesso! Verifique seu e-mail (${email}) e confirme seu cadastro antes de fazer login.`
        )
        navigate('/login', { replace: true })
        return
      }

      // Sem usuário válido retornado: e-mail já cadastrado ou cadastro rejeitado
      setError('Este e-mail já está cadastrado. Faça login ou use outro e-mail.')
    } catch (err: any) {
      const raw = err?.message ?? err?.error_description ?? err?.error ?? String(err ?? '')
      const msg = String(raw).toLowerCase()

      console.error('[Register] signUp error:', err)

      if (
        msg.includes('already registered') ||
        msg.includes('user already registered') ||
        msg.includes('duplicate') ||
        msg.includes('já cadastrado') ||
        msg.includes('email already exists') ||
        err?.status === 400
      ) {
        setError('Este e-mail já está cadastrado. Faça login ou use outro e-mail.')
        return
      }
      setError(raw || 'Erro ao criar conta. Tente novamente.')
    }
  }

  return (
    <div className="register__container">
      <h1 className="register__logo">Criar conta</h1>
      <p className="register__subtitle">Preencha os dados para começar a usar o Veranto.</p>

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