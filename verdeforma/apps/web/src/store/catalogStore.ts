import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { supabase } from '@/lib/supabase'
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

        if (error) throw error
        set({ plants: data ?? [], loading: false, error: null })
      } catch (err) {
        set({
          loading: false,
          error: err instanceof Error ? err.message : 'Erro ao carregar catálogo de plantas',
        })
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
