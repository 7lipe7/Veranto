import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { signUp, navigate } = vi.hoisted(() => ({
  signUp: vi.fn(),
  navigate: vi.fn(),
}))

vi.mock('@/store/authStore', () => ({
  useAuthStore: (selector: (state: { signUp: typeof signUp; loading: boolean }) => unknown) =>
    selector({ signUp, loading: false }),
}))

vi.mock('react-router-dom', () => ({
  useNavigate: () => navigate,
}))

import { Register } from '@/features/auth/Register'

describe('Register', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('alert', vi.fn())
  })

  it('rejects a signup response with no identities as an existing email', async () => {
    signUp.mockResolvedValue({
      user: { id: 'existing-user', identities: [] },
      session: null,
    })

    render(<Register />)
    fireEvent.change(screen.getByPlaceholderText('Seu nome'), { target: { value: 'Nome' } })
    fireEvent.change(screen.getByPlaceholderText('seu@email.com'), { target: { value: 'existing@example.com' } })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))

    expect(await screen.findByText('Este e-mail já está cadastrado. Faça login ou use outro e-mail.')).toBeTruthy()
    expect(alert).not.toHaveBeenCalled()
    expect(navigate).not.toHaveBeenCalled()
  })

  it('confirms signup when Supabase returns a new identity', async () => {
    signUp.mockResolvedValue({
      user: { id: 'new-user', identities: [{ provider: 'email' }] },
      session: null,
    })

    render(<Register />)
    fireEvent.change(screen.getByPlaceholderText('Seu nome'), { target: { value: 'Nome' } })
    fireEvent.change(screen.getByPlaceholderText('seu@email.com'), { target: { value: 'new@example.com' } })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))

    expect(await screen.findByText('Preencha os dados para começar a usar o Veranto.')).toBeTruthy()
    expect(alert).toHaveBeenCalledWith(
      'Conta criada com sucesso! Verifique seu e-mail (new@example.com) e confirme seu cadastro antes de fazer login.'
    )
    expect(navigate).toHaveBeenCalledWith('/login', { replace: true })
  })
})
