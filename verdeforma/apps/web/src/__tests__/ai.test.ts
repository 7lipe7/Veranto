import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
}))

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: mocks.getSession,
    },
  },
}))

import { gerarImagemAi } from '@/lib/ai'

describe('gerarImagemAi', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getSession.mockResolvedValue({
      data: { session: { access_token: 'session-token' } },
      error: null,
    })
  })

  it('identifies session connection failures separately from API failures', async () => {
    mocks.getSession.mockRejectedValue(new TypeError('Failed to fetch'))

    const resultado = await gerarImagemAi({
      prompt: 'jardim',
      imagemBase64: 'aW1hZ2U=',
      canvasWidth: 1200,
      canvasHeight: 800,
    })

    expect(resultado.sucesso).toBe(false)
    expect(resultado.erro).toContain('validar sua sessão no Supabase')
    expect(resultado.erro).not.toContain('API de geração')
  })

  it('identifies image generation API connection failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    const resultado = await gerarImagemAi({
      prompt: 'jardim',
      imagemBase64: 'aW1hZ2U=',
      canvasWidth: 1200,
      canvasHeight: 800,
    })

    expect(resultado.sucesso).toBe(false)
    expect(resultado.erro).toContain('/api/ai/image')
    expect(resultado.erro).toContain('Failed to fetch')
  })
})
