import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { obterUrlFotoProjeto, obterUrlImagemPlanta } from '@/lib/supabase'
import { supabase } from '@/lib/supabase'

const mockCreateSignedUrl = vi.fn()
const mockFrom = vi.fn(() => ({
  createSignedUrl: mockCreateSignedUrl,
}) as any)

beforeEach(() => {
  vi.clearAllMocks()
  vi.spyOn(supabase.storage, 'from').mockImplementation(mockFrom)
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('obterUrlImagemPlanta', () => {
  it('deve retornar null quando o caminho for nulo ou vazio', async () => {
    expect(await obterUrlImagemPlanta(null)).toBeNull()
    expect(await obterUrlImagemPlanta('')).toBeNull()
  })

  describe('obterUrlFotoProjeto', () => {
    it('assina um caminho do bucket privado', async () => {
      mockCreateSignedUrl.mockResolvedValue({
        data: { signedUrl: 'https://mock.supabase.co/storage/v1/object/sign/project-photos/user/project/photo.jpg?token=abc' },
        error: null,
      })

      await expect(obterUrlFotoProjeto('user/project/photo.jpg')).resolves.toContain('/sign/project-photos/')
      expect(supabase.storage.from).toHaveBeenCalledWith('project-photos')
      expect(mockCreateSignedUrl).toHaveBeenCalledWith('user/project/photo.jpg', 3600)
    })

    it('converte URLs antigas públicas do bucket em URLs assinadas', async () => {
      mockCreateSignedUrl.mockResolvedValue({
        data: { signedUrl: 'https://mock.supabase.co/storage/v1/object/sign/project-photos/project/photo.jpg?token=abc' },
        error: null,
      })

      await obterUrlFotoProjeto('https://mock.supabase.co/storage/v1/object/public/project-photos/project/photo.jpg')
      expect(mockCreateSignedUrl).toHaveBeenCalledWith('project/photo.jpg', 3600)
    })

    it('mantém URLs externas que não pertencem ao bucket de fotos', async () => {
      const url = 'https://cdn.example.com/photo.jpg'
      await expect(obterUrlFotoProjeto(url)).resolves.toBe(url)
      expect(mockCreateSignedUrl).not.toHaveBeenCalled()
    })
  })

  it('deve retornar a URL como está quando já for http(s)', async () => {
    const url = 'https://cdn.exemplo.com/planta.png'
    expect(await obterUrlImagemPlanta(url)).toBe(url)

    const urlHttp = 'http://cdn.exemplo.com/planta.jpg'
    expect(await obterUrlImagemPlanta(urlHttp)).toBe(urlHttp)
  })

  it('deve construir uma URL assinada do Supabase Storage para caminhos relativos', async () => {
    mockCreateSignedUrl.mockResolvedValue({
      data: { signedUrl: 'https://mock.supabase.co/storage/v1/object/sign/plant-images/plantas/monstera.png?token=abc123' },
      error: null,
    })

    const resultado = await obterUrlImagemPlanta('plantas/monstera.png')
    expect(resultado).toContain('supabase.co')
    expect(resultado).toContain('plant-images')
    expect(resultado).toContain('plantas/monstera.png')
    expect(mockCreateSignedUrl).toHaveBeenCalledWith('plantas/monstera.png', 3600)
  })

  it('deve retornar null quando a assinatura da URL falhar', async () => {
    mockCreateSignedUrl.mockResolvedValue({
      data: null,
      error: { message: 'Object not found' },
    })

    const resultado = await obterUrlImagemPlanta('plantas/inexistente.png')
    expect(resultado).toBeNull()
  })
})
