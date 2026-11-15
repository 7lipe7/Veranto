import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/authStore'
import {
  getAllProjects,
  putProject,
  deleteProjectDb,
  addSyncQueue,
  getSyncQueue,
  removeSyncQueue,
  putPhoto,
  type LocalProject,
  type SyncQueueItem,
} from '@/lib/idb'
import type { BackgroundImageTransform, DocumentJson, CanvasElement } from '@/types'

interface ProjectFilters {
  search: string
  sortBy: 'date' | 'name'
  sortDir: 'asc' | 'desc'
}

interface SyncState {
  synced: boolean
  pending: boolean
  error: string | null
}

interface ProjectsState {
  projects: LocalProject[]
  current: LocalProject | null
  filters: ProjectFilters
  sync: SyncState
  loading: boolean
  setFilters: (patch: Partial<ProjectFilters>) => void
  setCurrent: (project: LocalProject | null) => void
  loadProjects: () => Promise<void>
  createProject: (name: string, file?: File) => Promise<string>
  updateProjectName: (id: string, name: string) => Promise<void>
  duplicateProject: (id: string) => Promise<void>
  deleteProject: (id: string) => Promise<void>
  saveDocument: (id: string, elements: CanvasElement[], width: number, height: number, backgroundImage?: BackgroundImageTransform, originalImagePath?: string | null) => Promise<void>
  enqueueSync: (item: Omit<SyncQueueItem, 'id' | 'createdAt' | 'attempts'>) => Promise<void>
  syncPending: () => Promise<void>
  getVisible: () => LocalProject[]
}

function currentOwnerId() {
  return useAuthStore.getState().user?.id ?? 'local'
}

export const useProjectsStore = create<ProjectsState>()(
  devtools((set, get) => ({
    projects: [],
    current: null,
    filters: { search: '', sortBy: 'date', sortDir: 'desc' },
    sync: { synced: true, pending: false, error: null },
    loading: true,

    setFilters: (patch) =>
      set((state) => ({ filters: { ...state.filters, ...patch } })),

    setCurrent: (project) => set({ current: project }),

    getVisible: () => {
      const state = get()
      let list = [...state.projects]
      if (state.filters.search) {
        const term = state.filters.search.toLowerCase()
        list = list.filter((p) => p.name.toLowerCase().includes(term))
      }
      list.sort((a, b) => {
        if (state.filters.sortBy === 'name') {
          return a.name.localeCompare(b.name) * (state.filters.sortDir === 'asc' ? 1 : -1)
        }
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      })
      return list
    },

    loadProjects: async () => {
      set({ loading: true })
      try {
        const projects = await getAllProjects()
        set({ projects, loading: false })
      } catch (err) {
        set({
          loading: false,
          sync: { ...get().sync, error: err instanceof Error ? err.message : 'Erro ao carregar projetos' },
        })
      }
    },

    createProject: async (name, file) => {
      const id = crypto.randomUUID()
      const now = new Date().toISOString()
      const documentJson: DocumentJson = { version: 1, elements: [] }

      let originalImagePath: string | null = null
      if (file) {
        await putPhoto(id, file, file.type)
        originalImagePath = `local://photos/${id}`
      }

      const project: LocalProject = {
        id,
        ownerId: currentOwnerId(),
        name,
        originalImagePath,
        canvasWidth: 1200,
        canvasHeight: 800,
        documentJson,
        documentVersion: 1,
        createdAt: now,
        updatedAt: now,
        syncStatus: 'pending',
        remoteVersion: null,
      }

      await putProject(project)
      await addSyncQueue({ type: 'create', projectId: id, payload: { name, originalImagePath } })

      set((state) => ({
        projects: [project, ...state.projects],
        current: project,
      }))
      return id
    },

    updateProjectName: async (id, name) => {
      const state = get()
      const project = state.projects.find((p) => p.id === id)
      if (!project) return
      const updated: LocalProject = { ...project, name, updatedAt: new Date().toISOString(), syncStatus: 'pending' }
      await putProject(updated)
      await addSyncQueue({ type: 'update', projectId: id, payload: { name } })
      set({
        projects: state.projects.map((p) => (p.id === id ? updated : p)),
        current: state.current?.id === id ? updated : state.current,
      })
    },

    duplicateProject: async (id) => {
      const state = get()
      const project = state.projects.find((p) => p.id === id)
      if (!project) return
      const newId = crypto.randomUUID()
      const now = new Date().toISOString()
      const copy: LocalProject = {
        ...project,
        id: newId,
        name: `${project.name} (cópia)`,
        createdAt: now,
        updatedAt: now,
        syncStatus: 'pending',
        remoteVersion: null,
      }
      await putProject(copy)
      await addSyncQueue({ type: 'create', projectId: newId, payload: { name: copy.name, originalImagePath: copy.originalImagePath } })
      set({ projects: [copy, ...state.projects] })
    },

    deleteProject: async (id) => {
      const state = get()
      await deleteProjectDb(id)
      await addSyncQueue({ type: 'delete', projectId: id, payload: {} })
      set({
        projects: state.projects.filter((p) => p.id !== id),
        current: state.current?.id === id ? null : state.current,
      })
    },

    saveDocument: async (id: string, elements: CanvasElement[], width: number, height: number, backgroundImage?: BackgroundImageTransform, originalImagePath?: string | null) => {
      const state = get()
      const project = state.projects.find((p) => p.id === id)
      if (!project) return
      const documentJson: DocumentJson = {
        version: 1,
        elements,
        backgroundImage: backgroundImage ?? project.documentJson.backgroundImage,
      }
      const updated: LocalProject = {
        ...project,
        canvasWidth: width,
        canvasHeight: height,
        documentJson,
        originalImagePath: originalImagePath ?? project.originalImagePath,
        documentVersion: project.documentVersion + 1,
        updatedAt: new Date().toISOString(),
        syncStatus: 'pending',
      }
      await putProject(updated)
      await addSyncQueue({
        type: 'update',
        projectId: id,
        payload: {
          documentJson,
          canvasWidth: width,
          canvasHeight: height,
          originalImagePath: originalImagePath ?? project.originalImagePath,
        },
      })
      set({
        projects: state.projects.map((p) => (p.id === id ? updated : p)),
        current: state.current?.id === id ? updated : state.current,
      })
    },

    enqueueSync: async (item) => {
      await addSyncQueue(item)
    },

    syncPending: async () => {
      set({ sync: { synced: false, pending: true, error: null } })
      try {
        const queue = await getSyncQueue()
        for (const item of queue) {
          try {
            if (item.type === 'create') {
              const payload = item.payload as { name: string; originalImagePath: string | null }
              const { error } = await supabase
                .from('projects')
                .insert([{ id: item.projectId, owner_id: currentOwnerId(), name: payload.name, original_image_path: payload.originalImagePath }])
              if (error) throw error
            } else if (item.type === 'update') {
              const payload = item.payload as {
                name?: string
                documentJson?: DocumentJson
                canvasWidth?: number
                canvasHeight?: number
                originalImagePath?: string | null
              }
              const updates: Record<string, unknown> = { updated_at: new Date().toISOString() }
              if (payload.name !== undefined) updates.name = payload.name
              if (payload.documentJson !== undefined) updates.document_json = payload.documentJson
              if (payload.canvasWidth !== undefined) updates.canvas_width = payload.canvasWidth
              if (payload.canvasHeight !== undefined) updates.canvas_height = payload.canvasHeight
              if (payload.originalImagePath !== undefined) updates.original_image_path = payload.originalImagePath
              const { error } = await supabase.from('projects').update(updates).eq('id', item.projectId)
              if (error) throw error
            } else if (item.type === 'delete') {
              const { error } = await supabase.from('projects').delete().eq('id', item.projectId)
              if (error) throw error
            }
            await removeSyncQueue(item.id as number)
          } catch (err) {
            console.error('Sync item failed', item.type, err)
          }
        }
        const remaining = await getSyncQueue()
        set({
          sync: {
            synced: remaining.length === 0,
            pending: false,
            error: remaining.length > 0 ? 'Alguns itens ainda estão pendentes' : null,
          },
        })
      } catch (err) {
        set({
          sync: { synced: false, pending: false, error: err instanceof Error ? err.message : 'Falha na sincronização' },
        })
      }
    },
  }))
)
