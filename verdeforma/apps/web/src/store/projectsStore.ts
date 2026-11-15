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
  getPhoto,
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
  return useAuthStore.getState().user?.id ?? null
}

// Faz upload da foto do projeto para o Supabase Storage e retorna a URL pública
async function uploadPhotoToSupabase(projectId: string, file: File): Promise<string | null> {
  try {
    const fileName = `${projectId}/${file.name}`
    const { error } = await supabase.storage
      .from('project-photos')
      .upload(fileName, file, { upsert: true })

    if (error) throw error

    const { data } = supabase.storage.from('project-photos').getPublicUrl(fileName)
    return data.publicUrl
  } catch (err) {
    console.error('Erro ao fazer upload da foto para o Supabase:', err)
    return null
  }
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
        const ownerId = currentOwnerId()
        let remoteProjects: LocalProject[] = []

        // 1. Tenta carregar do Supabase se o usuário estiver autenticado
        if (ownerId) {
          try {
            const { data, error } = await supabase
              .from('projects')
              .select('*')
              .eq('owner_id', ownerId)
              .order('updated_at', { ascending: false })

            if (error) {
              console.error('Supabase load error:', error)
            } else if (data) {
              remoteProjects = data.map((p: any) => ({
                id: p.id,
                ownerId: p.owner_id,
                name: p.name,
                originalImagePath: p.original_image_path ?? null,
                canvasWidth: p.canvas_width ?? 1200,
                canvasHeight: p.canvas_height ?? 800,
                documentJson: p.document_json ?? { version: 1, elements: [] },
                documentVersion: p.document_version ?? 1,
                createdAt: p.created_at,
                updatedAt: p.updated_at,
                syncStatus: 'synced' as const,
                remoteVersion: p.document_version ?? null,
              }))
            }
          } catch (err) {
            console.error('Supabase connection error:', err)
          }
        }

        // 2. Carrega do IndexedDB (local)
        const localProjects = await getAllProjects()

        // 3. Mescla: prioriza remoto se houver, senão usa local
        const merged: LocalProject[] = []
        const remoteIds = new Set(remoteProjects.map((p) => p.id))

        // Adiciona projetos remotos
        merged.push(...remoteProjects)

        // Adiciona projetos locais que não estão no remoto
        for (const local of localProjects) {
          if (!remoteIds.has(local.id)) {
            merged.push(local)
          }
        }

        // Ordena por updatedAt
        merged.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())

        set({ projects: merged, loading: false })
        console.log('Projetos carregados:', merged.length, '(remotos:', remoteProjects.length, ', locais:', localProjects.length, ')')
      } catch (err) {
        set({
          loading: false,
          sync: { ...get().sync, error: err instanceof Error ? err.message : 'Erro ao carregar projetos' },
        })
        console.error('Erro ao carregar projetos:', err)
      }
    },

    createProject: async (name, file) => {
      const ownerId = currentOwnerId()
      if (!ownerId) {
        throw new Error('Usuário não autenticado. Faça login para criar e sincronizar projetos.')
      }
      const id = crypto.randomUUID()
      const now = new Date().toISOString()
      const documentJson: DocumentJson = { version: 1, elements: [] }

      let originalImagePath: string | null = null
      if (file) {
        // Salva localmente no IndexedDB (funciona offline)
        await putPhoto(id, file, file.type)
        originalImagePath = `local://photos/${id}`

        // Tenta fazer upload para o Supabase Storage (se estiver online)
        const supabaseUrl = await uploadPhotoToSupabase(id, file)
        if (supabaseUrl) {
          originalImagePath = supabaseUrl
        }
      }

      const project: LocalProject = {
        id,
        ownerId,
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
      console.log('Projeto criado localmente:', id, name)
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
      const ownerId = currentOwnerId()
      if (!ownerId) {
        set({ sync: { synced: false, pending: false, error: 'Usuário não autenticado. Faça login para sincronizar.' } })
        return
      }

      set({ sync: { synced: false, pending: true, error: null } })
      try {
        // 1. Faz upload de fotos pendentes (projetos com caminho local://photos/)
        const projects = await getAllProjects()
        for (const project of projects) {
          if (project.originalImagePath?.startsWith('local://photos/')) {
            const foto = await getPhoto(project.id)
            if (foto) {
              const file = new File([foto.blob], `${project.id}.jpg`, { type: foto.contentType })
              const supabaseUrl = await uploadPhotoToSupabase(project.id, file)
              if (supabaseUrl) {
                // Atualiza o projeto local com a URL do Supabase
                const updated: LocalProject = {
                  ...project,
                  originalImagePath: supabaseUrl,
                  updatedAt: new Date().toISOString(),
                }
                await putProject(updated)
                // Enqueue update para sincronizar o novo caminho no Supabase
                await addSyncQueue({
                  type: 'update',
                  projectId: project.id,
                  payload: { originalImagePath: supabaseUrl },
                })
              }
            }
          }
        }

        // 2. Processa a fila de sync
        const queue = await getSyncQueue()
        console.log('Itens na fila de sync:', queue.length)

        for (const item of queue) {
          try {
            if (item.type === 'create') {
              const payload = item.payload as { name: string; originalImagePath: string | null }
              const { error } = await supabase
                .from('projects')
                .insert([{ id: item.projectId, owner_id: ownerId, name: payload.name, original_image_path: payload.originalImagePath }])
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

        // Após sync, recarrega projetos do Supabase para atualizar estados
        void get().loadProjects()

        const remaining = await getSyncQueue()
        set({
          sync: {
            synced: remaining.length === 0,
            pending: false,
            error: remaining.length > 0 ? 'Alguns itens ainda estão pendentes' : null,
          },
        })
        console.log('Sync concluído. Restante:', remaining.length)
      } catch (err) {
        set({
          sync: { synced: false, pending: false, error: err instanceof Error ? err.message : 'Falha na sincronização' },
        })
        console.error('Erro no sync:', err)
      }
    },
  }))
)
