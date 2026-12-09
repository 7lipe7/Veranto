import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import { authMiddleware } from './middleware/auth.js'

const PORT = process.env.PORT ?? 3001
const MODELO_FLUX = '@cf/black-forest-labs/flux-2-klein-4b'

const app = express()
app.use(cors())
app.use(express.json({ limit: '7mb' }))

// Rate limiter global: 100 requests por IP a cada 15 minutos
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { erro: 'Muitas requisições; tente novamente em 15 minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
})

app.use(globalLimiter) // Aplica a todas as rotas

// Cabeçalhos de segurança aplicados a todas as respostas da API.
// Reduz a superfície de ataque (clickjacking, MIME-sniffing, referrer leakage,
// execução de conteúdo não intencional e acesso a APIs do navegador).
app.use((_req, res, next) => {
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader(
    'Permissions-Policy',
    'geolocation=(), microphone=(), camera=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()',
  )
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none';",
  )
  res.setHeader('X-Frame-Options', 'DENY')
  next()
})

function mensagemDaCloudflare(dados: unknown): string | undefined {
  if (typeof dados !== 'object' || dados === null) return undefined

  if ('errors' in dados && Array.isArray(dados.errors)) {
    const primeiroErro = dados.errors[0]
    if (
      typeof primeiroErro === 'object' &&
      primeiroErro !== null &&
      'message' in primeiroErro &&
      typeof primeiroErro.message === 'string'
    ) {
      return primeiroErro.message
    }
  }

  return 'message' in dados && typeof dados.message === 'string'
    ? dados.message
    : undefined
}

function ehTimeoutDaCloudflare(dados: unknown): boolean {
  if (
    typeof dados !== 'object' ||
    dados === null ||
    !('errors' in dados) ||
    !Array.isArray(dados.errors)
  ) {
    return false
  }

  return dados.errors.some(
    (erro) =>
      typeof erro === 'object' &&
      erro !== null &&
      (('code' in erro && (erro.code === 3007 || erro.code === '3007')) ||
        ('message' in erro &&
          typeof erro.message === 'string' &&
          /request timeout/i.test(erro.message))),
  )
}

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.post('/api/ai/image', authMiddleware, rateLimit({
  windowMs: 60 * 1000,
  max: 3,
  message: {
    erro: 'Limite excedido: máximo 3 requisições de geração de imagem por minuto. Aguarde e tente novamente.',
  },
  standardHeaders: true,
  legacyHeaders: false,
}), async (req, res) => {
  const corpo: unknown = req.body
  if (
    typeof corpo !== 'object' ||
    corpo === null ||
    !('prompt' in corpo) ||
    !('imagemBase64' in corpo) ||
    !('canvasWidth' in corpo) ||
    !('canvasHeight' in corpo)
  ) {
    res.status(400).json({ erro: 'Informe a descrição e a imagem do projeto.' })
    return
  }

  const prompt = corpo.prompt
  const imagemReferenciaBase64 = corpo.imagemBase64
  const canvasWidth = corpo.canvasWidth
  const canvasHeight = corpo.canvasHeight
  const usarIntegracaoFotografica =
    typeof corpo === 'object' && corpo !== null && 'usarIntegracaoFotografica' in corpo
      ? (corpo as { usarIntegracaoFotografica?: unknown }).usarIntegracaoFotografica === true
      : false

  // Quando integração fotográfica está ativa, o prompt de sistema já fornece o conteúdo.
  // Só exige prompt do usuário quando a integração não está ativa.
  if (!usarIntegracaoFotografica && (typeof prompt !== 'string' || prompt.trim().length === 0 || prompt.length > 2048)) {
    res.status(400).json({ erro: 'A descrição deve ter entre 1 e 2048 caracteres.' })
    return
  }

  if (
    typeof imagemReferenciaBase64 !== 'string' ||
    imagemReferenciaBase64.length > 5_000_000 ||
    imagemReferenciaBase64.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(imagemReferenciaBase64)
  ) {
    res.status(400).json({ erro: 'A imagem de referência é inválida ou muito grande.' })
    return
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
    res.status(400).json({ erro: 'As dimensões do projeto são inválidas.' })
    return
  }

  const imagemBytes = Buffer.from(imagemReferenciaBase64, 'base64')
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
    res.status(400).json({
      erro: 'A imagem de referência precisa estar no formato JPEG ou PNG.',
    })
    return
  }

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID
  const apiToken = process.env.CLOUDFLARE_API_TOKEN
  if (!accountId || !apiToken) {
    res.status(500).json({ erro: 'A integração com geração de imagens não está configurada no servidor.' })
    return
  }

  const contentType = ehJpeg ? 'image/jpeg' : 'image/png'
  const nomeArquivo = ehJpeg ? 'projeto.jpg' : 'projeto.png'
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
      new Blob([new Uint8Array(imagemBytes)], { type: contentType }),
      nomeArquivo,
    )
    return formulario
  }

  const tamanhosTentativa = [1024, 768, 512, 256]

  for (let tentativa = 0; tentativa < tamanhosTentativa.length; tentativa += 1) {
    const ladoMaiorSaida = tamanhosTentativa[tentativa]!
    let respostaCloudflare: Response = {} as Response
    const sinalTimeout = AbortSignal.timeout(120_000)
    try {
      respostaCloudflare = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${MODELO_FLUX}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiToken}`,
          },
          body: criarFormulario(ladoMaiorSaida),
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
        res.status(504).json({
          erro: 'A Cloudflare não respondeu a tempo, mesmo reduzindo a resolução. Tente novamente mais tarde.',
        })
        return
      }

      console.error('Não foi possível conectar ao serviço de geração de imagens.')
      res.status(502).json({ erro: 'Não foi possível conectar ao serviço de geração de imagens.' })
    }

    if (!respostaCloudflare.ok) {
      let dados: unknown = null
      const contentType = respostaCloudflare.headers.get('content-type') ?? ''
      if (contentType.includes('application/json')) {
        try {
          dados = await respostaCloudflare.json()
        } catch {
          dados = null
        }
      }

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

      console.error(
        `Cloudflare AI respondeu HTTP ${respostaCloudflare.status} (${contentType || 'sem Content-Type'}).`,
      )
      res.status(502).json({
        erro:
          mensagemDaCloudflare(dados) ??
          `Erro ao gerar imagem com IA (Cloudflare HTTP ${respostaCloudflare.status}).`,
      })
      return
    }

    const cloudflareContentType = respostaCloudflare.headers.get('content-type') ?? ''
    if (!cloudflareContentType.includes('application/json')) {
      const texto = await respostaCloudflare.text().catch(() => '')
      console.error('Cloudflare retornou conteúdo não-JSON:', texto.slice(0, 500))
      res.status(502).json({
        erro: 'A API de IA retornou uma resposta inesperada (não é JSON). Verifique as credenciais da Cloudflare.',
      })
      return
    }

    let dados: unknown
    try {
      dados = await respostaCloudflare.json()
    } catch {
      res.status(502).json({ erro: 'O serviço de geração de imagens retornou uma resposta inválida.' })
      return
    }

    const dadosComoObjeto = dados as { result?: { image?: string } | null } | null
    const imagemBase64 =
      typeof dados === 'object' &&
      dados !== null &&
      dadosComoObjeto !== null &&
      typeof dadosComoObjeto.result === 'object' &&
      dadosComoObjeto.result !== null &&
      typeof dadosComoObjeto.result.image === 'string'
        ? dadosComoObjeto.result.image
        : ''

    if (!imagemBase64) {
      res.status(502).json({ erro: 'A API de IA não retornou uma imagem.' })
      return
    }

    res.json({ imagemBase64 })
    return
  }

  res.status(502).json({ erro: 'O serviço de geração de imagens excedeu o tempo limite.' })
})

app.listen(PORT, () => {
  console.log(`API Veranto rodando em http://localhost:${PORT}`)
})
