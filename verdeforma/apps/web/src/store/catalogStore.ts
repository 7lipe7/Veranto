import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/authStore'
import type { Plant } from '@/types'

interface CatalogState {
  plants: Plant[]
  loading: boolean
  error: string | null
  search: string
  category: string | null
  setSearch: (s: string) => void
  setCategory: (c: string | null) => void
  loadPlants: () => Promise<void>
  createPlant: (plant: Omit<Plant, 'id' | 'created_at' | 'owner_id'>, imageFile?: File) => Promise<string>
  updatePlant: (id: string, plant: Omit<Partial<Plant>, 'owner_id'>, imageFile?: File) => Promise<void>
  deletePlant: (id: string) => Promise<void>
  getFiltered: () => Plant[]
}

export const useCatalogStore = create<CatalogState>()(
  devtools((set, get) => ({
    plants: [],
    loading: true,
    error: null,
    search: '',
    category: null,

    setSearch: (s) => set({ search: s }),

    setCategory: (c) => set({ category: c }),

    loadPlants: async () => {
      set({ loading: true, error: null })
      try {
        const { data, error } = await supabase
          .from('plants')
          .select('*')
          .order('name')

        if (error) { console.error("Insert error:", error); throw new Error("Erro ao salvar planta: " + error.message) }
        set({ plants: data ?? [], loading: false, error: null })
      } catch (err) {
        set({
          loading: false,
          error: err instanceof Error ? err.message : 'Erro ao carregar catálogo de plantas',
        })
      }
    },

    createPlant: async (plant, imageFile) => {
      set({ loading: true, error: null })
      try {
        let imagePath: string | null = null

        if (imageFile) {
          const fileName = `${crypto.randomUUID()}-${imageFile.name}`
          const { error: uploadError } = await supabase.storage
            .from('plant-images')
            .upload(fileName, imageFile)
          if (uploadError) { console.error('Upload error:', uploadError); throw new Error('Erro ao fazer upload: ' + uploadError.message) }
          imagePath = fileName
        }

        const ownerId = useAuthStore.getState().user?.id
        if (!ownerId) {
          throw new Error('Usuário não autenticado.')
        }

        const { data, error } = await supabase
          .from('plants')
          .insert([{ ...plant, owner_id: ownerId, image_path: imagePath }])
          .select()
          .single()

        if (error) { console.error("Insert error:", error); throw new Error("Erro ao salvar planta: " + error.message) }

        set((state) => ({
          plants: [...state.plants, data],
          loading: false,
        }))
        return data.id
      } catch (err) {
        set({
          loading: false,
          error: err instanceof Error ? err.message : 'Erro ao criar planta',
        })
        throw err
      }
    },

    updatePlant: async (id, plant, imageFile) => {
      set({ loading: true, error: null })
      try {
        let imagePath: string | undefined = undefined

        if (imageFile) {
          const fileName = `${crypto.randomUUID()}-${imageFile.name}`
          const { error: uploadError } = await supabase.storage
            .from('plant-images')
            .upload(fileName, imageFile)
          if (uploadError) { console.error('Upload error:', uploadError); throw new Error('Erro ao fazer upload: ' + uploadError.message) }
          imagePath = fileName
        }

        const { error } = await supabase
          .from('plants')
          .update({ ...plant, ...(imagePath !== undefined ? { image_path: imagePath } : {}) })
          .eq('id', id)

        if (error) { console.error("Insert error:", error); throw new Error("Erro ao salvar planta: " + error.message) }

        set((state) => ({
          plants: state.plants.map((p) => (p.id === id ? { ...p, ...plant, ...(imagePath !== undefined ? { image_path: imagePath } : {}) } : p)),
          loading: false,
        }))
      } catch (err) {
        set({
          loading: false,
          error: err instanceof Error ? err.message : 'Erro ao atualizar planta',
        })
        throw err
      }
    },

    deletePlant: async (id) => {
      set({ loading: true, error: null })
      try {
        const { error } = await supabase.from('plants').delete().eq('id', id)
        if (error) { console.error("Insert error:", error); throw new Error("Erro ao salvar planta: " + error.message) }
        set((state) => ({
          plants: state.plants.filter((p) => p.id !== id),
          loading: false,
        }))
      } catch (err) {
        set({
          loading: false,
          error: err instanceof Error ? err.message : 'Erro ao excluir planta',
        })
        throw err
      }
    },

    getFiltered: () => {
      const state = get()
      return state.plants.filter((p) => {
        const matchSearch = p.name.toLowerCase().includes(state.search.toLowerCase())
        const matchCat = state.category ? p.category === state.category : true
        return matchSearch && matchCat
      })
    },
  }))
)
