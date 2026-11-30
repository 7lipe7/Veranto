import type { ImagemGeradaIA } from '@/types'
import { supabase } from '@/lib/supabase'
import { montarPromptIntegrado, PROMPT_INTEGRACAO_FOTOGRAFICA_PNG } from '@/lib/prompts'

export interface GerarImagemAiParams {
  /** Descrição textual da imagem a gerar (1 a 2048 caracteres) */
  prompt: string
  imagemBase64: string
  canvasWidth: number
  canvasHeight: number
  /** Quando true, aplica o prompt de sistema de integração fotográfica dos elementos PNG */
  usarIntegracaoFotografica?: boolean
}

export interface GerarImagemAiResultado {
  sucesso: boolean
  /** Imagem gerada em Base64 (JPEG) quando sucesso=true */
  imagemBase64: string
  erro?: string
}

export interface RemoverFundoParams {
  /** Imagem em Base64 (data URL ou raw base64) */
  imagemBase64: string
}

export interface RemoverFundoResultado {
  sucesso: boolean
  /** Imagem sem fundo em Base64 (PNG com transparência) quando sucesso=true */
  imagemBase64: string
  erro?: string
}

export { PROMPT_INTEGRACAO_FOTOGRAFICA_PNG }

export function dataUrlDeBase64(base64: string): string {
  return `data:image/jpeg;charset=utf-8;base64,${base64}`
}

export async function gerarImagemAi(
  params: GerarImagemAiParams,
): Promise<GerarImagemAiResultado> {
  try {
    let accessToken: string | undefined
    try {
      const { data, error } = await supabase.auth.getSession()
      if (error) throw error
      accessToken = data.session?.access_token
    } catch (erro) {
      const detalhe = erro instanceof Error ? ` (${erro.message})` : ''
      return {
        sucesso: false,
        imagemBase64: '',
        erro: `Não foi possível validar sua sessão no Supabase. Verifique a conexão e tente entrar novamente.${detalhe}`,
      }
    }

    if (!accessToken) {
      return {
        sucesso: false,
        imagemBase64: '',
        erro: 'Faça login novamente para gerar imagens.',
      }
    }

    const promptFinal = montarPromptIntegrado(
      params.prompt,
      params.usarIntegracaoFotografica ?? false,
    )

    let resposta: Response
    try {
      resposta = await fetch('/api/ai/image', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: promptFinal,
          imagemBase64: params.imagemBase64,
          canvasWidth: params.canvasWidth,
          canvasHeight: params.canvasHeight,
          usarIntegracaoFotografica: params.usarIntegracaoFotografica ?? false,
        }),
      })
    } catch (erro) {
      const detalhe = erro instanceof Error ? ` (${erro.message})` : ''
      return {
        sucesso: false,
        imagemBase64: '',
        erro: `Não foi possível conectar à API de geração (/api/ai/image). Verifique sua conexão e tente novamente.${detalhe}`,
      }
    }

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

/** Remove o fundo de uma imagem usando Cloudflare Workers AI (@cf/bria/remove-background). */
export async function removerFundoImagem(
  params: RemoverFundoParams,
): Promise<RemoverFundoResultado> {
  try {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw error

    const accessToken = data.session?.access_token
    if (!accessToken) {
      return {
        sucesso: false,
        imagemBase64: '',
        erro: 'Faça login novamente para remover o fundo.',
      }
    }

    const resposta = await fetch('/api/ai/remove-background', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image: params.imagemBase64,
      }),
    })

    const textoResposta = await resposta.text()
    if (!textoResposta.trim()) {
      return {
        sucesso: false,
        imagemBase64: '',
        erro: `A API respondeu sem conteúdo (HTTP ${resposta.status}). Verifique se o servidor da API está em execução.`,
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
        erro: erro ?? 'Erro ao remover fundo da imagem',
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
        erro: 'A API de remoção de fundo não retornou uma imagem.',
      }
    }

    return { sucesso: true, imagemBase64 }
  } catch (erro) {
    return {
      sucesso: false,
      imagemBase64: '',
      erro: erro instanceof Error ? erro.message : 'Erro desconhecido ao remover fundo',
    }
  }
}
