import type { ImagemGeradaIA } from '@/types'
import { supabase } from '@/lib/supabase'

export interface GerarImagemAiParams {
  /** Descrição textual da imagem a gerar (1 a 2048 caracteres) */
  prompt: string
  imagemBase64: string
  canvasWidth: number
  canvasHeight: number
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
    const { data, error } = await supabase.auth.getSession()
    if (error) throw error

    const accessToken = data.session?.access_token
    if (!accessToken) {
      return {
        sucesso: false,
        imagemBase64: '',
        erro: 'Faça login novamente para gerar imagens.',
      }
    }

    const resposta = await fetch('/api/ai/image', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: params.prompt,
        imagemBase64: params.imagemBase64,
        canvasWidth: params.canvasWidth,
        canvasHeight: params.canvasHeight,
      }),
    })

    const textoResposta = await resposta.text()
    if (!textoResposta.trim()) {
      return {
        sucesso: false,
        imagemBase64: '',
        erro:
          resposta.status === 502
            ? 'O proxy do Vite não conseguiu conectar à API em localhost:3001. Inicie o servidor da API e confira se ele subiu sem erros.'
            : `A API respondeu sem conteúdo (HTTP ${resposta.status}). Verifique se o servidor da API está em execução.`,
      }
    }

    let dados: unknown
    try {
      dados = JSON.parse(textoResposta)
    } catch {
      const tipoConteudo = resposta.headers.get('content-type') ?? 'desconhecido'
      return {
        sucesso: false,
        imagemBase64: '',
        erro: `A API retornou uma resposta inválida (HTTP ${resposta.status}, tipo ${tipoConteudo}).`,
      }
    }

    const erro =
      typeof dados === 'object' &&
      dados !== null &&
      'erro' in dados &&
      typeof dados.erro === 'string'
        ? dados.erro
        : typeof dados === 'object' &&
            dados !== null &&
            'error' in dados &&
            typeof dados.error === 'string'
          ? dados.error
          : undefined
    if (!resposta.ok) {
      return {
        sucesso: false,
        imagemBase64: '',
        erro: erro ?? 'Erro ao gerar imagem com IA',
      }
    }

    const imagemBase64 =
      typeof dados === 'object' &&
      dados !== null &&
      'imagemBase64' in dados &&
      typeof dados.imagemBase64 === 'string'
        ? dados.imagemBase64
        : ''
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
