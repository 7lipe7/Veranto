import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Variáveis de ambiente do Supabase não configuradas. Crie um arquivo .env.local baseado em .env.example'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storage: sessionStorage, // Usa sessionStorage em vez de localStorage para maior segurança
  },
})

export function obterUrlImagemPlanta(imagePath: string | null): string | null {
  if (!imagePath) return null
  // Se já for uma URL completa, retornar como está
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath
  }
  // Construir URL do Supabase Storage (bucket público plant-images)
  const { data } = supabase.storage.from('plant-images').getPublicUrl(imagePath)
  return data.publicUrl
}
