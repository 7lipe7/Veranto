import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { signUp, navigate, showAlert } = vi.hoisted(() => ({
  signUp: vi.fn(),
  navigate: vi.fn(),
  showAlert: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
    confirm: vi.fn(),
  },
}))

vi.mock('@/store/authStore', () => ({
  useAuthStore: (selector: (state: { signUp: typeof signUp; loading: boolean }) => unknown) =>
    selector({ signUp, loading: false }),
}))

vi.mock('react-router-dom', () => ({
  useNavigate: () => navigate,
}))

vi.mock('@/lib/swal', () => ({
  showAlert,
}))

import { Register } from '@/features/auth/Register'

describe('Register', () => {
  beforeEach(() => {
    vi.clearAllMocks()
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
    expect(showAlert.success).not.toHaveBeenCalled()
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
    expect(showAlert.success).toHaveBeenCalledWith(
      'Conta criada com sucesso',
      'Verifique seu e-mail (new@example.com) e confirme seu cadastro antes de fazer login.'
    )
    expect(navigate).toHaveBeenCalledWith('/login', { replace: true })
  })

  it('shows a retryable error message when Supabase returns HTTP 503', async () => {
    signUp.mockRejectedValueOnce({
      name: 'AuthRetryableFetchError',
      status: 503,
      message: 'HTTP 503',
    })

    render(<Register />)
    fireEvent.change(screen.getByPlaceholderText('Seu nome'), { target: { value: 'Nome' } })
    fireEvent.change(screen.getByPlaceholderText('seu@email.com'), { target: { value: 'new@example.com' } })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))

    expect(await screen.findByText(/Não foi possível criar a conta no momento/)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeTruthy()
    expect(showAlert.success).not.toHaveBeenCalled()
    expect(navigate).not.toHaveBeenCalled()
  })

  it('retries signup when the user clicks Tentar novamente after a retryable error', async () => {
    let shouldFail = true
    signUp.mockImplementation(() => {
      if (shouldFail) {
        shouldFail = false
        return Promise.reject({
          name: 'AuthRetryableFetchError',
          status: 503,
          message: 'HTTP 503',
        })
      }
      return Promise.resolve({
        user: { id: 'new-user', identities: [{ provider: 'email' }] },
        session: null,
      })
    })

    const user = userEvent.setup()

    render(<Register />)
    await user.type(screen.getByPlaceholderText('Seu nome'), 'Nome')
    await user.type(screen.getByPlaceholderText('seu@email.com'), 'new@example.com')
    await user.type(screen.getByPlaceholderText('••••••••'), 'password')

    await user.click(screen.getByRole('button', { name: 'Criar conta' }))
    await screen.findByText(/Não foi possível criar a conta no momento/)

    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }))

    // Se o retry funcionou, o showAlert de sucesso deve ser exibido
    expect(showAlert.success).toHaveBeenCalledWith(
      'Conta criada com sucesso',
      'Verifique seu e-mail (new@example.com) e confirme seu cadastro antes de fazer login.'
    )
    expect(navigate).toHaveBeenCalledWith('/login', { replace: true })
  })

  it('shows a retryable error message when Supabase returns email rate limit exceeded', async () => {
    signUp.mockRejectedValueOnce({
      name: 'AuthApiError',
      status: 429,
      message: 'email rate limit exceeded',
    })

    render(<Register />)
    fireEvent.change(screen.getByPlaceholderText('Seu nome'), { target: { value: 'Nome' } })
    fireEvent.change(screen.getByPlaceholderText('seu@email.com'), { target: { value: 'new@example.com' } })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))

    expect(await screen.findByText(/Não foi possível criar a conta no momento/)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeTruthy()
  })
})
