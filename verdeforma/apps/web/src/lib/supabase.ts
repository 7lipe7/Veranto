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
    storage: sessionStorage,
  },
})

export async function obterUrlImagemPlanta(imagePath: string | null): Promise<string | null> {
  if (!imagePath) return null
  // Se já for uma URL completa, retornar como está
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath
  }
  // Construir URL assinada do Supabase Storage (bucket privado plant-images)
  // Expira em 1 hora (3600 segundos)
  const { data, error } = await supabase.storage.from('plant-images').createSignedUrl(imagePath, 3600)
  if (error) {
    console.error('Erro ao gerar URL assinada para imagem da planta:', error)
    return null
  }
  return data.signedUrl
}

export async function obterUrlFotoProjeto(imagePath: string | null): Promise<string | null> {
  if (!imagePath) return null

  let caminhoStorage = imagePath
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    const url = new URL(imagePath)
    const segmentos = url.pathname.split('/')
    const indiceBucket = segmentos.findIndex((segmento) => segmento === 'project-photos')
    if (indiceBucket < 0) return imagePath
    caminhoStorage = segmentos.slice(indiceBucket + 1).map(decodeURIComponent).join('/')
  }

  const { data, error } = await supabase.storage
    .from('project-photos')
    .createSignedUrl(caminhoStorage, 3600)
  if (error) {
    console.error('Erro ao gerar URL assinada para foto do projeto:', error)
    return null
  }
  return data.signedUrl
}
