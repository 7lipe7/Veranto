import { describe, it, expect } from 'vitest'
import { obterUrlImagemPlanta } from '@/lib/supabase'

describe('obterUrlImagemPlanta', () => {
  it('deve retornar null quando o caminho for nulo ou vazio', () => {
    expect(obterUrlImagemPlanta(null)).toBeNull()
    expect(obterUrlImagemPlanta('')).toBeNull()
  })

  it('deve retornar a URL como está quando já for http(s)', () => {
    const url = 'https://cdn.exemplo.com/planta.png'
    expect(obterUrlImagemPlanta(url)).toBe(url)

    const urlHttp = 'http://cdn.exemplo.com/planta.jpg'
    expect(obterUrlImagemPlanta(urlHttp)).toBe(urlHttp)
  })

  it('deve construir a URL do Supabase Storage para caminhos relativos', () => {
    const resultado = obterUrlImagemPlanta('plantas/monstera.png')
    expect(resultado).toContain('supabase.co')
    expect(resultado).toContain('storage/v1/object/public')
    expect(resultado).toContain('plant-images')
    expect(resultado).toContain('plantas/monstera.png')
  })
})
