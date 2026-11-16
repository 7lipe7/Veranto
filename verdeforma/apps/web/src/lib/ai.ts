import type { ImagemGeradaIA } from '@/types'

const CLOUDFLARE_API_TOKEN = import.meta.env.VITE_CLOUDFLARE_API_TOKEN
const CLOUDFLARE_ACCOUNT_ID = import.meta.env.VITE_CLOUDFLARE_ACCOUNT_ID

if (!CLOUDFLARE_API_TOKEN || !CLOUDFLARE_ACCOUNT_ID) {
  throw new Error(
    'Variáveis de ambiente do Cloudflare Workers AI não configuradas. ' +
    'Defina VITE_CLOUDFLARE_ACCOUNT_ID e VITE_CLOUDFLARE_API_TOKEN no .env',
  )
}

const MODELO_FLUX = '@cf/black-forest-labs/flux-1-schnell'

const URL_FLUX = `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/ai/run/${MODELO_FLUX}`

export interface GerarImagemAiParams {
  /** Descrição textual da imagem a gerar (1 a 2048 caracteres) */
  prompt: string
  /** Número de passos de difusão (máximo 8, padrão 4) */
  steps?: number
  /** Semente aleatória para reprodutibilidade */
  seed?: number
}

export interface GerarImagemAiResultado {
  sucesso: boolean
  /** Imagem gerada em Base64 (JPEG) quando sucesso=true */
  imagemBase64: string
  erro?: string
}

export function dataUrlDeBase64(base64: string): string {
  return `data:image/jpeg;charset=utf-8;base64,${base64}`
}

export async function gerarImagemAi(
  params: GerarImagemAiParams,
): Promise<GerarImagemAiResultado> {
  try {
    const resposta = await fetch(URL_FLUX, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: params.prompt,
        steps: params.steps ?? 4,
        seed: params.seed ?? Math.floor(Math.random() * 1_000_000),
      }),
    })

    const dados = await resposta.json()

    if (!resposta.ok) {
      const mensagem =
        dados.errors?.[0]?.message ?? dados.message ?? 'Erro ao gerar imagem com IA'
      return { sucesso: false, imagemBase64: '', erro: mensagem }
    }

    const imagemBase64 = dados.result?.image ?? ''
    if (!imagemBase64) {
      return {
        sucesso: false,
        imagemBase64: '',
        erro: 'A API de IA não retornou uma imagem.',
      }
    }

    return { sucesso: true, imagemBase64 }
  } catch (erro) {
    return {
      sucesso: false,
      imagemBase64: '',
      erro: erro instanceof Error ? erro.message : 'Erro desconhecido ao gerar imagem',
    }
  }
}

/** Converte o resultado da geração em um objeto ImagemGeradaIA pronto para o estado do editor. */
export function criarImagemGeradaIA(
  prompt: string,
  imagemBase64: string,
): ImagemGeradaIA {
  return {
    id: crypto.randomUUID(),
    prompt,
    url: dataUrlDeBase64(imagemBase64),
    criadoEm: new Date().toISOString(),
  }
}
