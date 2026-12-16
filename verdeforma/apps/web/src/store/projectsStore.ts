import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/authStore'
import { getCanvasDimensionsFromFile } from '@/lib/canvasDimensions'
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

// Faz upload da foto do projeto para o bucket privado e retorna o caminho do objeto
async function uploadPhotoToSupabase(projectId: string, file: File): Promise<string | null> {
  try {
    const ownerId = currentOwnerId()
    if (!ownerId) throw new Error('Usuário não autenticado.')
    const fileName = `${ownerId}/${projectId}/${file.name}`
    const { error } = await supabase.storage
      .from('project-photos')
      .upload(fileName, file, { upsert: true })

    if (error) throw error

    return fileName
  } catch (err) {
    console.error('Erro ao fazer upload da foto para o Supabase:', err)
    return null
  }
}

async function persistirImagemGerada(projectId: string, dataUrl: string): Promise<string> {
  const correspondencia =
    /^data:(image\/(?:jpeg|png|webp))(?:;charset=[^;,]+)?;base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl)
  if (!correspondencia) {
    throw new Error('A imagem gerada possui um formato inválido.')
  }

  const [, contentType, base64] = correspondencia
  const extensao = contentType === 'image/jpeg' ? 'jpg' : contentType.split('/')[1]
  const nomeArquivo = `imagem-gerada.${extensao}`
  const chaveFoto = `${projectId}/${nomeArquivo}`
  const bytes = Uint8Array.from(atob(base64), (caractere) => caractere.charCodeAt(0))
  const blob = new Blob([bytes], { type: contentType })

  await putPhoto(chaveFoto, blob, contentType)
  const arquivo = new File([blob], nomeArquivo, { type: contentType })
  const urlSupabase = await uploadPhotoToSupabase(projectId, arquivo)
  return urlSupabase ?? `local://photos/${chaveFoto}`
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

        // 2. Carrega do IndexedDB (local) — apenas projetos do usuário logado
        const allLocalProjects = await getAllProjects()
        const localProjects = allLocalProjects.filter((p) => p.ownerId === ownerId)
        const syncQueue = (await getSyncQueue()).filter(
          (item) => {
            // Filtra itens de sync apenas do usuário logado (verifica se o projeto pertence a ele)
            const proj = allLocalProjects.find((p) => p.id === item.projectId)
            return !proj || proj.ownerId === ownerId
          },
        )

        // 3. Preserva cópias locais enquanto houver alterações na fila de sync.
        const merged: LocalProject[] = []
        const remoteIds = new Set(remoteProjects.map((p) => p.id))
        const localById = new Map(localProjects.map((project) => [project.id, project]))
        const pendingIds = new Set(
          syncQueue.filter((item) => item.type !== 'delete').map((item) => item.projectId),
        )
        const deletedIds = new Set(
          syncQueue.filter((item) => item.type === 'delete').map((item) => item.projectId),
        )

        for (const remoto of remoteProjects) {
          if (deletedIds.has(remoto.id)) continue
          const local = localById.get(remoto.id)
          const useLocal = local && pendingIds.has(remoto.id)
          // Se tem versão local com imagem e versão remota SEM imagem, preserve a local
          let projetoParaUsar = useLocal ? local : remoto
          if (local && local.originalImagePath && !remoto.originalImagePath) {
            projetoParaUsar = { ...local, updatedAt: remoto.updatedAt ?? local.updatedAt }
            console.log('[ProjectsStore.loadProjects] Preservando imagem local (remota não tem):', local.id)
          }
          console.log('[ProjectsStore.loadProjects] Merge remoto:', {
            id: remoto.id,
            remotoHasImage: !!remoto.originalImagePath,
            localHasImage: local?.originalImagePath ? true : false,
            useLocal,
            finalHasImage: !!projetoParaUsar.originalImagePath,
          })
          merged.push(projetoParaUsar)
        }

        for (const local of localProjects) {
          if (!remoteIds.has(local.id) && !deletedIds.has(local.id)) {
            console.log('[ProjectsStore.loadProjects] Adicionando local-only:', {
              id: local.id,
              name: local.name,
              hasImage: !!local.originalImagePath,
            })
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
      console.log('[ProjectsStore.createProject] Iniciando:', { name, file: file ? `${file.name} (${file.size} bytes)` : null })
      const ownerId = currentOwnerId()
      if (!ownerId) {
        throw new Error('Usuário não autenticado. Faça login para criar e sincronizar projetos.')
      }
      const { width: canvasWidth, height: canvasHeight } = await getCanvasDimensionsFromFile(file)
      const id = crypto.randomUUID()
      const now = new Date().toISOString()
      const documentJson: DocumentJson = { version: 1, elements: [] }

      let originalImagePath: string | null = null
      if (file) {
        // Salva localmente no IndexedDB (funciona offline)
        await putPhoto(id, file, file.type)
        originalImagePath = `local://photos/${id}`
        console.log('[ProjectsStore.createProject] Foto salva no IndexedDB:', { id, originalImagePath })

        // Tenta fazer upload para o Supabase Storage (se estiver online)
        const supabaseUrl = await uploadPhotoToSupabase(id, file)
        if (supabaseUrl) {
          originalImagePath = supabaseUrl
          console.log('[ProjectsStore.createProject] Foto enviada para Supabase:', supabaseUrl)
        }
      }

      const project: LocalProject = {
        id,
        ownerId,
        name,
        originalImagePath,
        canvasWidth,
        canvasHeight,
        documentJson,
        documentVersion: 1,
        createdAt: now,
        updatedAt: now,
        syncStatus: 'pending',
        remoteVersion: null,
      }

      console.log('[ProjectsStore.createProject] Projeto criado:', { id, name, originalImagePath, syncStatus: 'pending' })

      await putProject(project)
      await addSyncQueue({
        type: 'create',
        projectId: id,
        payload: { name, originalImagePath, canvasWidth, canvasHeight },
      })

      const state = get()
      set({
        projects: [project, ...state.projects],
        current: project,
      })
      console.log('[ProjectsStore.createProject] Projeto adicionado ao store. Total:', state.projects.length + 1)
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
      await addSyncQueue({
        type: 'create',
        projectId: newId,
        payload: {
          name: copy.name,
          originalImagePath: copy.originalImagePath,
          canvasWidth: copy.canvasWidth,
          canvasHeight: copy.canvasHeight,
        },
      })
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
      if (!project) throw new Error('Projeto não encontrado para salvar.')

      let caminhoImagemOriginal =
        originalImagePath === undefined ? project.originalImagePath : originalImagePath
      if (caminhoImagemOriginal?.startsWith('data:image/')) {
        caminhoImagemOriginal = await persistirImagemGerada(id, caminhoImagemOriginal)
      }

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
        originalImagePath: caminhoImagemOriginal,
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
          originalImagePath: caminhoImagemOriginal,
        },
      })
      set({
        projects: state.projects.map((p) => (p.id === id ? updated : p)),
        current: state.current?.id === id ? updated : state.current,
      })
      void get().syncPending()
    },

    enqueueSync: async (item) => {
      await addSyncQueue(item)
    },

    syncPending: async () => {
      const ownerId = currentOwnerId()
      if (get().sync.pending) return
      if (!ownerId) {
        set({ sync: { synced: false, pending: false, error: 'Usuário não autenticado. Faça login para sincronizar.' } })
        return
      }

      set({ sync: { synced: false, pending: true, error: null } })
      try {
        // 1. Faz upload de fotos pendentes (projetos com caminho local://photos/) — apenas do usuário logado
        const allProjects = await getAllProjects()
        const projects = allProjects.filter((p) => p.ownerId === ownerId)
        for (const project of projects) {
          if (project.originalImagePath?.startsWith('local://photos/')) {
            const chaveFoto = project.originalImagePath.slice('local://photos/'.length)
            const foto = await getPhoto(chaveFoto)
            if (foto) {
              const nomeArquivo = chaveFoto.startsWith(`${project.id}/`)
                ? chaveFoto.slice(project.id.length + 1)
                : `${project.id}.jpg`
              const file = new File([foto.blob], nomeArquivo, { type: foto.contentType })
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
              const payload = item.payload as {
                name: string
                originalImagePath: string | null
                canvasWidth?: number
                canvasHeight?: number
              }
              const { error } = await supabase
                .from('projects')
                .insert([{
                  id: item.projectId,
                  owner_id: ownerId,
                  name: payload.name,
                  original_image_path: payload.originalImagePath,
                  canvas_width: payload.canvasWidth ?? 1200,
                  canvas_height: payload.canvasHeight ?? 800,
                }])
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
