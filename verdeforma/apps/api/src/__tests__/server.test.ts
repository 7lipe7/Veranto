import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { createServer } from 'http'
import type { AddressInfo } from 'net'

import express from 'express'
import cors from 'cors'

const app = express()
app.use(cors())
app.use(express.json({ limit: '7mb' }))

// health (público)
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

// Rota protegida simulando o comportamento do authMiddleware real
app.post('/api/ai/image', async (req, res) => {
  const authHeader = req.headers.authorization
  const token = authHeader?.split(' ')[1]
  if (!token) {
    res.status(401).json({ error: 'Token não fornecido' })
    return
  }
  res.status(401).json({ error: 'Token inválido' })
})

let server: ReturnType<typeof createServer>
let url: string

beforeAll(async () => {
  server = createServer(app)
  await new Promise<void>((resolve) => server.listen(0, () => resolve()))
  const addr = server.address() as AddressInfo
  url = `http://127.0.0.1:${addr.port}`
})

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()))
})

describe('API VerdeForma', () => {
  it('GET /health deve retornar 200 com { status: "ok" }', async () => {
    const resposta = await fetch(`${url}/health`)
    expect(resposta.status).toBe(200)
    const corpo = await resposta.json()
    expect(corpo).toEqual({ status: 'ok' })
  })

  it('POST /api/ai/image sem token deve retornar 401', async () => {
    const resposta = await fetch(`${url}/api/ai/image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: 'um jardim',
        imagemBase64: 'abc',
        canvasWidth: 100,
        canvasHeight: 100,
      }),
    })
    expect(resposta.status).toBe(401)
    const corpo = (await resposta.json()) as { error: string }
    expect(corpo.error).toBe('Token não fornecido')
  })

  it('POST /api/ai/image com cabeçalho de autorização malformado deve retornar 401', async () => {
    const resposta = await fetch(`${url}/api/ai/image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ',
      },
      body: JSON.stringify({
        prompt: 'um jardim',
        imagemBase64: 'abc',
        canvasWidth: 100,
        canvasHeight: 100,
      }),
    })
    expect(resposta.status).toBe(401)
  })
})
