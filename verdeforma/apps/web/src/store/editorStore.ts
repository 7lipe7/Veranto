import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { LocalProject } from '@/lib/idb'
import type {
  BackgroundImageTransform,
  CanvasElement,
  DocumentJson,
  EstadoGeracaoIA,
  ImagemGeradaIA,
} from '@/types'

interface EditorHistory {
  past: DocumentJson[]
  future: DocumentJson[]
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
      const doc = criarDocumento(state.elements, state.backgroundImageTransform)
      set({
        elements: [...state.elements, el],
        selectedId: el.id,
        history: { past: [...state.history.past.slice(-49), doc], future: [] },
      })
    },

    updateElement: (id, patch) => {
      set((state) => ({
        elements: state.elements.map((el) => (el.id === id ? { ...el, ...patch } : el)),
      }))
    },

    commitElement: (id, patch) => {
      const state = get()
      const doc = criarDocumento(state.elements, state.backgroundImageTransform)
      set({
        elements: state.elements.map((el) => (el.id === id ? { ...el, ...patch } : el)),
        history: { past: [...state.history.past.slice(-49), doc], future: [] },
      })
    },

    commitBackgroundImageTransform: (patch) => {
      const state = get()
      const doc = criarDocumento(state.elements, state.backgroundImageTransform)
      set({
        backgroundImageTransform: { ...state.backgroundImageTransform, ...patch },
        history: { past: [...state.history.past.slice(-49), doc], future: [] },
      })
    },

    deleteElement: (id) => {
      const state = get()
      const doc = criarDocumento(state.elements, state.backgroundImageTransform)
      set({
        elements: state.elements.filter((el) => el.id !== id),
        selectedId: state.selectedId === id ? null : state.selectedId,
        history: { past: [...state.history.past.slice(-49), doc], future: [] },
      })
    },

    duplicateElement: (id) => {
      const state = get()
      const el = state.elements.find((e) => e.id === id)
      if (!el) return
      const doc = criarDocumento(state.elements, state.backgroundImageTransform)
      const copy: CanvasElement = { ...el, id: crypto.randomUUID(), x: el.x + 20, y: el.y + 20 }
      set({
        elements: [...state.elements, copy],
        selectedId: copy.id,
        history: { past: [...state.history.past.slice(-49), doc], future: [] },
      })
    },

    selectElement: (id) => set({ selectedId: id }),

    setBackground: (src) => set({ backgroundImage: src }),

    setImagemGeradaIA: (imagem) => set({ imagemGeradaIA: imagem }),

    limparImagemGeradaIA: () => set({ imagemGeradaIA: null }),

    setEstadoGeracaoIA: (patch) =>
      set((state) => ({
        estadoGeracaoIA: { ...state.estadoGeracaoIA, ...patch },
      })),

    resizeCanvas: (w, h) => set((state) => ({
      canvasWidth: w,
      canvasHeight: h,
      backgroundImageTransform: state.backgroundImageTransform.locked
        ? { ...state.backgroundImageTransform, x: 0, y: 0, width: w, height: h }
        : state.backgroundImageTransform,
    })),

    undo: () => {
      const state = get()
      const { past, future } = state.history
      if (past.length === 0) return
      const current = criarDocumento(state.elements, state.backgroundImageTransform)
      const previous = past[past.length - 1]
      set({
        elements: previous.elements,
        backgroundImageTransform: previous.backgroundImage ?? state.backgroundImageTransform,
        selectedId: null,
        history: { past: past.slice(0, -1), future: [current, ...future] },
      })
    },

    redo: () => {
      const state = get()
      const { past, future } = state.history
      if (future.length === 0) return
      const current = criarDocumento(state.elements, state.backgroundImageTransform)
      const next = future[0]
      set({
        elements: next.elements,
        backgroundImageTransform: next.backgroundImage ?? state.backgroundImageTransform,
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
      backgroundImageTransform: { x: 0, y: 0, width: 1200, height: 800, rotation: 0, locked: true },
      history: { past: [], future: [] },
    }),
  }))
)
