import { describe, it, expect, beforeEach, vi } from 'vitest'
import type { CanvasElement, BackgroundImageTransform } from '@/types'

vi.mock('@/lib/ai', () => ({
  removerFundoImagem: vi.fn().mockResolvedValue({
    sucesso: true,
    imagemBase64: 'data:image/png;base64,abc123',
  }),
}))

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
    },
    storage: {
      from: vi.fn().mockReturnValue({
        upload: vi.fn().mockResolvedValue({ error: null }),
        getPublicUrl: vi.fn().mockReturnValue({ data: { publicUrl: 'https://example.com/foto.png' } }),
      }),
    },
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue({ data: [], error: null }),
      insert: vi.fn().mockResolvedValue({ error: null }),
      update: vi.fn().mockResolvedValue({ error: null }),
      delete: vi.fn().mockResolvedValue({ error: null }),
    }),
  },
  obterUrlImagemPlanta: vi.fn(),
}))

import { useEditorStore } from '@/store/editorStore'

const criarElemento = (overrides: Partial<CanvasElement> = {}): CanvasElement => ({
  id: 'el-1', plantId: 'planta-1', x: 100, y: 200, width: 50, height: 50,
  rotation: 0, zIndex: 0, locked: false, ...overrides,
})

const criarTransform = (overrides: Partial<BackgroundImageTransform> = {}): BackgroundImageTransform => ({
  x: 0, y: 0, width: 1200, height: 800, rotation: 0, locked: true, ...overrides,
})

describe('useEditorStore', () => {
  beforeEach(() => {
    useEditorStore.setState({
      elements: [], selectedId: null, canvasWidth: 1200, canvasHeight: 800,
      backgroundImage: null, backgroundImageTransform: criarTransform(),
      imagemGeradaIA: null,
      estadoGeracaoIA: { estaGerando: false, progresso: 0, erro: null, ultimaImagem: null },
      imagensSemFundo: {},
      estadoRemocaoFundo: { estaProcessando: false, elementoId: null, erro: null },
      history: { past: [], future: [] },
    })
  })
  it('deve adicionar um elemento, selecioná-lo e registrar snapshot no histórico', () => {
    const el = criarElemento({ id: 'el-a' })
    useEditorStore.getState().addElement(el)
    const state = useEditorStore.getState()
    expect(state.elements).toHaveLength(1)
    expect(state.elements[0]).toEqual(el)
    expect(state.selectedId).toBe('el-a')
    expect(state.history.past).toHaveLength(1)
    expect(state.history.future).toHaveLength(0)
  })

  it('deve adicionar múltiplos elementos e manter o histórico crescente', () => {
    useEditorStore.getState().addElement(criarElemento({ id: 'el-b' }))
    const pastAntes = useEditorStore.getState().history.past.length
    useEditorStore.getState().addElement(criarElemento({ id: 'el-c' }))
    const state = useEditorStore.getState()
    expect(state.elements).toHaveLength(2)
    expect(state.history.past).toHaveLength(pastAntes + 1)
  })

  it('deve atualizar um elemento existente pelo id', () => {
    useEditorStore.getState().addElement(criarElemento({ id: 'el-upd' }))
    useEditorStore.getState().updateElement('el-upd', { x: 999, y: 888 })
    const state = useEditorStore.getState()
    expect(state.elements).toHaveLength(1)
    expect(state.elements[0].x).toBe(999)
    expect(state.elements[0].y).toBe(888)
    expect(state.selectedId).toBe('el-upd')
  })

  it('deve remover um elemento e limpar a seleção se o removido estava selecionado', () => {
    useEditorStore.getState().addElement(criarElemento({ id: 'el-del' }))
    useEditorStore.getState().selectElement('el-del')
    expect(useEditorStore.getState().selectedId).toBe('el-del')
    useEditorStore.getState().deleteElement('el-del')
    const state = useEditorStore.getState()
    expect(state.elements).toHaveLength(0)
    expect(state.selectedId).toBeNull()
  })
  it('deve duplicar um elemento com novo id e posição deslocada', () => {
    const original = criarElemento({ id: 'el-orig', x: 100, y: 200 })
    useEditorStore.getState().addElement(original)
    useEditorStore.getState().duplicateElement('el-orig')
    const state = useEditorStore.getState()
    expect(state.elements).toHaveLength(2)
    const copia = state.elements.find((e) => e.id !== 'el-orig')
    expect(copia).toBeDefined()
    expect(copia!.id).not.toBe('el-orig')
    expect(copia!.x).toBe(120)
    expect(copia!.y).toBe(220)
    expect(state.selectedId).toBe(copia!.id)
  })

  it('não deve fazer nada ao duplicar elemento inexistente', () => {
    useEditorStore.getState().duplicateElement('nao-existe')
    const state = useEditorStore.getState()
    expect(state.elements).toHaveLength(0)
  })

  it('deve selecionar e desselecionar um elemento', () => {
    useEditorStore.getState().selectElement('qualquer-id')
    expect(useEditorStore.getState().selectedId).toBe('qualquer-id')
    useEditorStore.getState().selectElement(null)
    expect(useEditorStore.getState().selectedId).toBeNull()
  })

  it('deve definir a imagem de fundo e não duplicar snapshot se for a mesma', () => {
    useEditorStore.getState().setBackground('https://exemplo.com/foto.png')
    expect(useEditorStore.getState().backgroundImage).toBe('https://exemplo.com/foto.png')
    const pastAntes = useEditorStore.getState().history.past.length
    useEditorStore.getState().setBackground('https://exemplo.com/foto.png')
    expect(useEditorStore.getState().history.past).toHaveLength(pastAntes)
  })

  it('deve redimensionar o canvas e ajustar a transformação de fundo se estiver travada', () => {
    useEditorStore.getState().resizeCanvas(800, 600)
    const state = useEditorStore.getState()
    expect(state.canvasWidth).toBe(800)
    expect(state.canvasHeight).toBe(600)
    expect(state.backgroundImageTransform.width).toBe(800)
    expect(state.backgroundImageTransform.height).toBe(600)
    expect(state.backgroundImageTransform.x).toBe(0)
    expect(state.backgroundImageTransform.y).toBe(0)
  })

  it('não deve redimensionar se as dimensões forem iguais', () => {
    useEditorStore.getState().resizeCanvas(1200, 800)
    const state = useEditorStore.getState()
    expect(state.history.past).toHaveLength(0)
  })

  it('deve desfazer (undo) a última ação', () => {
    const el1 = criarElemento({ id: 'el-1' })
    const el2 = criarElemento({ id: 'el-2' })
    useEditorStore.getState().addElement(el1)
    useEditorStore.getState().addElement(el2)
    expect(useEditorStore.getState().elements).toHaveLength(2)
    useEditorStore.getState().undo()
    const state = useEditorStore.getState()
    expect(state.elements).toHaveLength(1)
    expect(state.elements[0].id).toBe('el-1')
    expect(state.history.future).toHaveLength(1)
  })

  it('não deve fazer nada ao desfazer sem histórico', () => {
    useEditorStore.getState().undo()
    const state = useEditorStore.getState()
    expect(state.elements).toHaveLength(0)
  })

  it('deve refazer (redo) após um undo', () => {
    const el = criarElemento({ id: 'el-redo' })
    useEditorStore.getState().addElement(el)
    useEditorStore.getState().undo()
    expect(useEditorStore.getState().elements).toHaveLength(0)
    useEditorStore.getState().redo()
    const state = useEditorStore.getState()
    expect(state.elements).toHaveLength(1)
    expect(state.elements[0].id).toBe('el-redo')
    expect(state.history.future).toHaveLength(0)
  })

  it('não deve fazer nada ao refazer sem futuro', () => {
    useEditorStore.getState().redo()
    const state = useEditorStore.getState()
    expect(state.elements).toHaveLength(0)
  })

  it('deve limpar todo o estado (clear)', () => {
    const el = criarElemento({ id: 'el-limpar' })
    useEditorStore.getState().addElement(el)
    useEditorStore.getState().setBackground('fundo.png')
    useEditorStore.getState().setImagemGeradaIA({
      id: 'img-1', prompt: 'teste', url: 'https://exemplo.com/img.png',
      criadoEm: new Date().toISOString(),
    })
    useEditorStore.getState().clear()
    const state = useEditorStore.getState()
    expect(state.elements).toHaveLength(0)
    expect(state.selectedId).toBeNull()
    expect(state.backgroundImage).toBeNull()
    expect(state.imagemGeradaIA).toBeNull()
    expect(state.canvasWidth).toBe(1200)
    expect(state.canvasHeight).toBe(800)
    expect(state.history.past).toHaveLength(0)
    expect(state.history.future).toHaveLength(0)
  })

  it('deve aplicar um patch na transformação de fundo via commitBackgroundImageTransform', () => {
    useEditorStore.getState().commitBackgroundImageTransform({ rotation: 45, locked: false })
    const state = useEditorStore.getState()
    expect(state.backgroundImageTransform.rotation).toBe(45)
    expect(state.backgroundImageTransform.locked).toBe(false)
    expect(state.backgroundImageTransform.width).toBe(1200)
    expect(state.history.past).toHaveLength(1)
  })
})


