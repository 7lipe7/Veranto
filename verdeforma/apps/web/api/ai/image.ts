/// <reference types="node" />

import { createClient } from '@supabase/supabase-js'
import type { IncomingMessage, ServerResponse } from 'node:http'

const MODELO_FLUX = '@cf/black-forest-labs/flux-2-klein-4b'

export const config = {
  maxDuration: 60,
}

type ApiRequest = IncomingMessage & { body: unknown }
type ApiResponse = ServerResponse & {
  status: (statusCode: number) => ApiResponse
  json: (body: unknown) => ApiResponse
}

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null
}

function mensagemDaCloudflare(dados: unknown): string | undefined {
  if (!ehObjeto(dados)) return undefined

  if (Array.isArray(dados.errors)) {
    const mensagens = dados.errors.flatMap((erro) =>
      ehObjeto(erro) && typeof erro.message === 'string' ? [erro.message] : [],
    )
    if (mensagens.length > 0) return mensagens.join('; ')
  }

  return typeof dados.message === 'string' ? dados.message : undefined
}

function ehTimeoutDaCloudflare(dados: unknown): boolean {
  if (!ehObjeto(dados) || !Array.isArray(dados.errors)) return false
  return dados.errors.some(
    (erro) =>
      ehObjeto(erro) &&
      (erro.code === 3007 ||
        erro.code === '3007' ||
        (typeof erro.message === 'string' && /request timeout/i.test(erro.message))),
  )
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ erro: 'Método não permitido.' })
  }

  const supabaseUrl = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL
  const supabaseAnonKey =
    process.env.SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY
  if (!supabaseUrl || !supabaseAnonKey) {
    return res.status(500).json({
      erro: 'A validação de autenticação não está configurada no servidor.',
    })
  }

  const token = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1]
  if (!token) {
    return res.status(401).json({ erro: 'Faça login novamente para gerar imagens.' })
  }

  let usuarioValido = false
  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey)
    const { data, error } = await supabase.auth.getUser(token)
    usuarioValido = !error && Boolean(data.user)
  } catch {
    return res.status(503).json({
      erro: 'Não foi possível validar sua sessão. Tente novamente.',
    })
  }
  if (!usuarioValido) {
    return res.status(401).json({ erro: 'Sua sessão expirou. Faça login novamente.' })
  }

  const corpo: unknown = req.body
  if (!ehObjeto(corpo)) {
    return res.status(400).json({ erro: 'Informe a descrição e a imagem do projeto.' })
  }

  const prompt = corpo.prompt
  const imagemBase64 = corpo.imagemBase64
  const canvasWidth = corpo.canvasWidth
  const canvasHeight = corpo.canvasHeight
  const usarIntegracaoFotografica = corpo.usarIntegracaoFotografica === true

  if (
    !usarIntegracaoFotografica &&
    (typeof prompt !== 'string' || prompt.trim().length === 0 || prompt.length > 2048)
  ) {
    return res.status(400).json({ erro: 'A descrição deve ter entre 1 e 2048 caracteres.' })
  }

  if (
    typeof imagemBase64 !== 'string' ||
    imagemBase64.length > 5_000_000 ||
    imagemBase64.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(imagemBase64)
  ) {
    return res.status(400).json({ erro: 'A imagem de referência é inválida ou muito grande.' })
  }

  if (
    typeof canvasWidth !== 'number' ||
    !Number.isFinite(canvasWidth) ||
    canvasWidth < 1 ||
    canvasWidth > 20_000 ||
    typeof canvasHeight !== 'number' ||
    !Number.isFinite(canvasHeight) ||
    canvasHeight < 1 ||
    canvasHeight > 20_000
  ) {
    return res.status(400).json({ erro: 'As dimensões do projeto são inválidas.' })
  }

  const imagemBytes = Buffer.from(imagemBase64, 'base64')
  const ehJpeg =
    imagemBytes.length >= 3 &&
    imagemBytes[0] === 0xff &&
    imagemBytes[1] === 0xd8 &&
    imagemBytes[2] === 0xff
  const ehPng =
    imagemBytes.length >= 8 &&
    imagemBytes[0] === 0x89 &&
    imagemBytes[1] === 0x50 &&
    imagemBytes[2] === 0x4e &&
    imagemBytes[3] === 0x47

  if (!ehJpeg && !ehPng) {
    return res.status(400).json({
      erro: 'A imagem de referência precisa estar no formato JPEG ou PNG.',
    })
  }

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID
  const apiToken = process.env.CLOUDFLARE_API_TOKEN
  if (!accountId || !apiToken) {
    return res.status(500).json({
      erro: 'A integração com geração de imagens não está configurada no servidor.',
    })
  }

  const criarFormulario = (ladoMaiorSaida: number) => {
    const escalaSaida = ladoMaiorSaida / Math.max(canvasWidth, canvasHeight)
    const ajustarDimensao = (valor: number) =>
      Math.min(1920, Math.max(256, Math.round((valor * escalaSaida) / 16) * 16))
    const formulario = new FormData()
    formulario.set('prompt', typeof prompt === 'string' ? prompt.trim() : '')
    formulario.set('width', String(ajustarDimensao(canvasWidth)))
    formulario.set('height', String(ajustarDimensao(canvasHeight)))
    formulario.set(
      'input_image_0',
      new Blob([new Uint8Array(imagemBytes)], {
        type: ehJpeg ? 'image/jpeg' : 'image/png',
      }),
      ehJpeg ? 'projeto.jpg' : 'projeto.png',
    )
    return formulario
  }

  const tamanhosTentativa = [1024, 768, 512, 256]

  for (let tentativa = 0; tentativa < tamanhosTentativa.length; tentativa += 1) {
    let respostaCloudflare: Response = {} as Response
    const sinalTimeout = AbortSignal.timeout(120_000)
    try {
      respostaCloudflare = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${MODELO_FLUX}`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${apiToken}` },
          body: criarFormulario(tamanhosTentativa[tentativa]),
          signal: sinalTimeout,
        },
      )
    } catch (erro) {
      const excedeuTempo =
        sinalTimeout.aborted ||
        (erro instanceof Error && ['AbortError', 'TimeoutError'].includes(erro.name))

      if (excedeuTempo && tentativa < tamanhosTentativa.length - 1) {
        console.warn('Cloudflare AI não respondeu a tempo; tentando próxima resolução menor.')
        await new Promise((resolve) => setTimeout(resolve, 1000))
        continue
      }

      if (excedeuTempo) {
        console.error('Cloudflare AI não respondeu dentro do limite de 120 segundos.')
        return res.status(504).json({
          erro: 'A Cloudflare não respondeu a tempo, mesmo reduzindo a resolução. Tente novamente mais tarde.',
        })
      }

      console.error('Não foi possível conectar ao serviço de geração de imagens.')
      return res.status(502).json({
        erro: 'Não foi possível conectar ao serviço de geração de imagens.',
      })
    }

    const contentType = respostaCloudflare.headers.get('content-type') ?? ''
    const textoResposta = await respostaCloudflare.text()
    let dados: unknown
    if (contentType.includes('application/json')) {
      try {
        dados = JSON.parse(textoResposta)
      } catch {
        return res.status(502).json({
          erro: 'O serviço de geração de imagens retornou uma resposta inválida.',
        })
      }
    }

    if (!respostaCloudflare.ok) {
      if (
        tentativa < tamanhosTentativa.length - 1 &&
        (respostaCloudflare.status === 408 || ehTimeoutDaCloudflare(dados))
      ) {
        console.warn(
          'Cloudflare AI excedeu o tempo limite; repetindo uma vez com resolução reduzida.',
        )
        await new Promise((resolve) => setTimeout(resolve, 1000))
        continue
      }

      const mensagem = mensagemDaCloudflare(dados)
      console.error(
        `Cloudflare AI respondeu HTTP ${respostaCloudflare.status} (${contentType || 'sem Content-Type'}).`,
      )
      return res.status(502).json({
        erro: mensagem ?? `A Cloudflare recusou a geração (HTTP ${respostaCloudflare.status}).`,
      })
    }

    if (!ehObjeto(dados) || !ehObjeto(dados.result) || typeof dados.result.image !== 'string') {
      console.error(
        `Cloudflare AI retornou formato inesperado (${contentType || 'sem Content-Type'}).`,
      )
      return res.status(502).json({
        erro: 'A API de IA não retornou uma imagem válida.',
      })
    }

    return res.status(200).json({ imagemBase64: dados.result.image })
  }

  return res.status(502).json({ erro: 'O serviço de geração de imagens excedeu o tempo limite.' })
}
