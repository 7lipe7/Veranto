import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { CanvasElement, DocumentJson } from '@/types'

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
  history: EditorHistory
  setProject: (project: {
    canvas_width: number
    canvas_height: number
    original_image_path: string | null
    document_json: any
  }) => void
  addElement: (el: CanvasElement) => void
  updateElement: (id: string, patch: Partial<CanvasElement>) => void
  commitElement: (id: string, patch: Partial<CanvasElement>) => void
  deleteElement: (id: string) => void
  duplicateElement: (id: string) => void
  selectElement: (id: string | null) => void
  setBackground: (src: string | null) => void
  resizeCanvas: (w: number, h: number) => void
  undo: () => void
  redo: () => void
  clear: () => void
}


export const useEditorStore = create<EditorState>()(
  devtools((set, get) => ({
    elements: [],
    selectedId: null,
    canvasWidth: 1200,
    canvasHeight: 800,
    backgroundImage: null,
    history: { past: [], future: [] },

    setProject: (project) => {
      const raw = project.document_json as { elements?: CanvasElement[] } | undefined
      set({
        elements: raw?.elements ?? [],
        canvasWidth: project.canvas_width ?? 1200,
        canvasHeight: project.canvas_height ?? 800,
        backgroundImage: project.original_image_path ?? null,
        selectedId: null,
        history: { past: [], future: [] },
      })
    },

    addElement: (el) => {
      const state = get()
      const doc: DocumentJson = { version: 1, elements: state.elements }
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
      const doc: DocumentJson = { version: 1, elements: state.elements }
      set({
        elements: state.elements.map((el) => (el.id === id ? { ...el, ...patch } : el)),
        history: { past: [...state.history.past.slice(-49), doc], future: [] },
      })
    },

    deleteElement: (id) => {
      const state = get()
      const doc: DocumentJson = { version: 1, elements: state.elements }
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
      const doc: DocumentJson = { version: 1, elements: state.elements }
      const copy: CanvasElement = { ...el, id: crypto.randomUUID(), x: el.x + 20, y: el.y + 20 }
      set({
        elements: [...state.elements, copy],
        selectedId: copy.id,
        history: { past: [...state.history.past.slice(-49), doc], future: [] },
      })
    },

    selectElement: (id) => set({ selectedId: id }),

    setBackground: (src) => set({ backgroundImage: src }),

    resizeCanvas: (w, h) => set({ canvasWidth: w, canvasHeight: h }),

    undo: () => {
      const state = get()
      const { past, future } = state.history
      if (past.length === 0) return
      const current: DocumentJson = { version: 1, elements: state.elements }
      const previous = past[past.length - 1]
      set({
        elements: previous.elements,
        selectedId: null,
        history: { past: past.slice(0, -1), future: [current, ...future] },
      })
    },

    redo: () => {
      const state = get()
      const { past, future } = state.history
      if (future.length === 0) return
      const current: DocumentJson = { version: 1, elements: state.elements }
      const next = future[0]
      set({
        elements: next.elements,
        selectedId: null,
        history: { past: [...past, current], future: future.slice(1) },
      })
    },

    clear: () => set({ elements: [], selectedId: null, backgroundImage: null, history: { past: [], future: [] } }),
  }))
)
