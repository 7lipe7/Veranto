import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { LocalProject } from '@/lib/idb'
import { removerFundoImagem } from '@/lib/ai'
import type {
  BackgroundImageTransform,
  CanvasElement,
  DocumentJson,
  EstadoGeracaoIA,
  ImagemGeradaIA,
} from '@/types'

interface EditorHistory {
  past: EditorSnapshot[]
  future: EditorSnapshot[]
}

interface EditorSnapshot {
  document: DocumentJson
  backgroundImage: string | null
  canvasWidth: number
  canvasHeight: number
}

interface EstadoRemocaoFundo {
  estaProcessando: boolean
  elementoId: string | null
  erro: string | null
}

interface EditorState {
  elements: CanvasElement[]
  selectedId: string | null
  canvasWidth: number
  canvasHeight: number
  backgroundImage: string | null
  backgroundImageTransform: BackgroundImageTransform
  imagemGeradaIA: ImagemGeradaIA | null
  estadoGeracaoIA: EstadoGeracaoIA
  imagensSemFundo: Record<string, string>
  estadoRemocaoFundo: EstadoRemocaoFundo
  history: EditorHistory
  setProject: (project: LocalProject) => void
  addElement: (el: CanvasElement) => void
  updateElement: (id: string, patch: Partial<CanvasElement>) => void
  commitElement: (id: string, patch: Partial<CanvasElement>) => void
  commitBackgroundImageTransform: (patch: Partial<BackgroundImageTransform>) => void
  deleteElement: (id: string) => void
  duplicateElement: (id: string) => void
  selectElement: (id: string | null) => void
  setBackground: (src: string | null) => void
  removerFundoDoElemento: (elementoId: string, imagemBase64: string) => Promise<void>
  setImagemGeradaIA: (imagem: ImagemGeradaIA | null) => void
  limparImagemGeradaIA: () => void
  setEstadoGeracaoIA: (patch: Partial<EstadoGeracaoIA>) => void
  resizeCanvas: (w: number, h: number) => void
  undo: () => void
  redo: () => void
  clear: () => void
}

function criarDocumento(elements: CanvasElement[], backgroundImage: BackgroundImageTransform): DocumentJson {
  return { version: 1, elements, backgroundImage }
}

function criarSnapshot(state: Pick<
  EditorState,
  'elements' | 'backgroundImageTransform' | 'backgroundImage' | 'canvasWidth' | 'canvasHeight'
>): EditorSnapshot {
  return {
    document: criarDocumento(state.elements, state.backgroundImageTransform),
    backgroundImage: state.backgroundImage,
    canvasWidth: state.canvasWidth,
    canvasHeight: state.canvasHeight,
  }
}


export const useEditorStore = create<EditorState>()(
  devtools((set, get) => ({
    elements: [],
    selectedId: null,
    canvasWidth: 1200,
    canvasHeight: 800,
    backgroundImage: null,
    imagemGeradaIA: null,
    estadoGeracaoIA: {
      estaGerando: false,
      progresso: 0,
      erro: null,
      ultimaImagem: null,
    },
    imagensSemFundo: {},
    estadoRemocaoFundo: {
      estaProcessando: false,
      elementoId: null,
      erro: null,
    },
    backgroundImageTransform: { x: 0, y: 0, width: 1200, height: 800, rotation: 0, locked: true },
    history: { past: [], future: [] },

    setProject: (project) => {
      set({
        elements: project.documentJson?.elements ?? [],
        canvasWidth: project.canvasWidth ?? 1200,
        canvasHeight: project.canvasHeight ?? 800,
        backgroundImage: project.originalImagePath ?? null,
        backgroundImageTransform: project.documentJson.backgroundImage ?? {
          x: 0,
          y: 0,
          width: project.canvasWidth ?? 1200,
          height: project.canvasHeight ?? 800,
          rotation: 0,
          locked: true,
        },
        selectedId: null,
        history: { past: [], future: [] },
      })
    },

    addElement: (el) => {
      const state = get()
      const snapshot = criarSnapshot(state)
      set({
        elements: [...state.elements, el],
        selectedId: el.id,
        history: { past: [...state.history.past.slice(-49), snapshot], future: [] },
      })
    },

    updateElement: (id, patch) => {
      set((state) => ({
        elements: state.elements.map((el) => (el.id === id ? { ...el, ...patch } : el)),
      }))
    },

    commitElement: (id, patch) => {
      const state = get()
      const snapshot = criarSnapshot(state)
      set({
        elements: state.elements.map((el) => (el.id === id ? { ...el, ...patch } : el)),
        history: { past: [...state.history.past.slice(-49), snapshot], future: [] },
      })
    },

    commitBackgroundImageTransform: (patch) => {
      const state = get()
      const snapshot = criarSnapshot(state)
      set({
        backgroundImageTransform: { ...state.backgroundImageTransform, ...patch },
        history: { past: [...state.history.past.slice(-49), snapshot], future: [] },
      })
    },

    deleteElement: (id) => {
      const state = get()
      const snapshot = criarSnapshot(state)
      set({
        elements: state.elements.filter((el) => el.id !== id),
        selectedId: state.selectedId === id ? null : state.selectedId,
        history: { past: [...state.history.past.slice(-49), snapshot], future: [] },
      })
    },

    duplicateElement: (id) => {
      const state = get()
      const el = state.elements.find((e) => e.id === id)
      if (!el) return
      const snapshot = criarSnapshot(state)
      const copy: CanvasElement = { ...el, id: crypto.randomUUID(), x: el.x + 20, y: el.y + 20 }
      set({
        elements: [...state.elements, copy],
        selectedId: copy.id,
        history: { past: [...state.history.past.slice(-49), snapshot], future: [] },
      })
    },

    aoTrazerFrente: (id: string) => {
      const state = get()
      const idx = state.elements.findIndex((el) => el.id === id)
      if (idx === -1 || idx === state.elements.length - 1) return
      const newElements = [...state.elements]
      const [moved] = newElements.splice(idx, 1)
      newElements.splice(idx + 1, 0, moved)
      const snapshot = criarSnapshot({ ...state })
      set({ elements: newElements, history: { past: [...state.history.past.slice(-49), snapshot], future: [] } })
    },

    aoEnviarAtras: (id: string) => {
      const state = get()
      const idx = state.elements.findIndex((el) => el.id === id)
      if (idx === -1 || idx === 0) return
      const newElements = [...state.elements]
      const [moved] = newElements.splice(idx, 1)
      newElements.unshift(moved)
      const snapshot = criarSnapshot({ ...state })
      set({ elements: newElements, history: { past: [...state.history.past.slice(-49), snapshot], future: [] } })
    },

    selectElement: (id) => set({ selectedId: id }),

    setBackground: (src) => {
      const state = get()
      if (state.backgroundImage === src) return
      const snapshot = criarSnapshot(state)
      set({
        backgroundImage: src,
        history: { past: [...state.history.past.slice(-49), snapshot], future: [] },
      })
    },

    setImagemGeradaIA: (imagem) => set({ imagemGeradaIA: imagem }),

    limparImagemGeradaIA: () => set({ imagemGeradaIA: null }),

    setEstadoGeracaoIA: (patch) =>
      set((state) => ({
        estadoGeracaoIA: { ...state.estadoGeracaoIA, ...patch },
      })),

    removerFundoDoElemento: async (_elementoId: string, imagemBase64: string) => {
      set({
        estadoRemocaoFundo: {
          estaProcessando: true,
          elementoId: _elementoId,
          erro: null,
        },
      })

      try {
        const resultado = await removerFundoImagem({ imagemBase64 })

        if (!resultado.sucesso) {
          set({
            estadoRemocaoFundo: {
              estaProcessando: false,
              elementoId: _elementoId,
              erro: resultado.erro ?? null,
            },
          })
          return
        }

        set((currentState) => ({
          imagensSemFundo: {
            ...currentState.imagensSemFundo,
            [_elementoId]: resultado.imagemBase64,
          },
          estadoRemocaoFundo: {
            estaProcessando: false,
            elementoId: null,
            erro: null,
          },
        }))
      } catch (erro) {
        set({
          estadoRemocaoFundo: {
            estaProcessando: false,
            elementoId: _elementoId,
            erro: erro instanceof Error ? erro.message : 'Erro ao remover fundo',
          },
        })
      }
    },

    limparRemocaoFundo: () =>
      set({
        imagensSemFundo: {},
        estadoRemocaoFundo: {
          estaProcessando: false,
          elementoId: null,
          erro: null,
        },
      }),

    resizeCanvas: (w, h) => {
      const state = get()
      if (state.canvasWidth === w && state.canvasHeight === h) return
      const snapshot = criarSnapshot(state)
      set({
        canvasWidth: w,
        canvasHeight: h,
        backgroundImageTransform: state.backgroundImageTransform.locked
          ? { ...state.backgroundImageTransform, x: 0, y: 0, width: w, height: h }
          : state.backgroundImageTransform,
        history: { past: [...state.history.past.slice(-49), snapshot], future: [] },
      })
    },

    undo: () => {
      const state = get()
      const { past, future } = state.history
      if (past.length === 0) return
      const current = criarSnapshot(state)
      const previous = past[past.length - 1]
      set({
        elements: previous.document.elements,
        backgroundImage: previous.backgroundImage,
        canvasWidth: previous.canvasWidth,
        canvasHeight: previous.canvasHeight,
        backgroundImageTransform: previous.document.backgroundImage ?? state.backgroundImageTransform,
        selectedId: null,
        history: { past: past.slice(0, -1), future: [current, ...future] },
      })
    },

    redo: () => {
      const state = get()
      const { past, future } = state.history
      if (future.length === 0) return
      const current = criarSnapshot(state)
      const next = future[0]
      set({
        elements: next.document.elements,
        backgroundImage: next.backgroundImage,
        canvasWidth: next.canvasWidth,
        canvasHeight: next.canvasHeight,
        backgroundImageTransform: next.document.backgroundImage ?? state.backgroundImageTransform,
        selectedId: null,
        history: { past: [...past, current], future: future.slice(1) },
      })
    },

    clear: () => set({
      elements: [],
      selectedId: null,
      backgroundImage: null,
      imagemGeradaIA: null,
      estadoGeracaoIA: {
        estaGerando: false,
        progresso: 0,
        erro: null,
        ultimaImagem: null,
      },
      imagensSemFundo: {},
      estadoRemocaoFundo: {
        estaProcessando: false,
        elementoId: null,
        erro: null,
      },
      backgroundImageTransform: { x: 0, y: 0, width: 1200, height: 800, rotation: 0, locked: true },
      history: { past: [], future: [] },
    }),
  }))
)
