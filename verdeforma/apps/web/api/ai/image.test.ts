import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({ auth: { getUser: mocks.getUser } }),
}))

import handler from './image.js'

describe('POST /api/ai/image timeout handling', () => {
  beforeEach(() => {
    vi.stubEnv('SUPABASE_URL', 'https://supabase.example')
    vi.stubEnv('SUPABASE_ANON_KEY', 'test-anon-key')
    vi.stubEnv('CLOUDFLARE_ACCOUNT_ID', 'test-account')
    vi.stubEnv('CLOUDFLARE_API_TOKEN', 'test-token')
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null })
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('retries one Cloudflare 3007 timeout and returns the generated image', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ errors: [{ code: 3007, message: 'Request timeout' }] }), {
          status: 408,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ result: { image: 'generated-image' } }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
    vi.stubGlobal('fetch', fetchMock)

    const req = {
      method: 'POST',
      headers: { authorization: 'Bearer test-session' },
      body: {
        prompt: 'jardim',
        imagemBase64: 'iVBORw0KGgo=',
        canvasWidth: 512,
        canvasHeight: 512,
      },
    }
    const responseData: unknown[] = []
    let responseStatus = 0
    const res = {
      status(status: number) {
        responseStatus = status
        return this
      },
      json(data: unknown) {
        responseData.push(data)
        return this
      },
      setHeader: vi.fn(),
    }

    await handler(req as never, res as never)

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls[0]?.[1]?.body).toMatchObject({
      get: expect.any(Function),
    })
    expect(fetchMock.mock.calls[0]?.[1]?.body.get('width')).toBe('1024')
    expect(fetchMock.mock.calls[1]?.[1]?.body.get('width')).toBe('768')
    expect(responseStatus).toBe(200)
    expect(responseData).toEqual([{ imagemBase64: 'generated-image' }])
  })

  it('retries once when the Cloudflare connection times out', async () => {
    const timeout = new Error('request timed out')
    timeout.name = 'TimeoutError'
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(timeout)
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ result: { image: 'generated-image' } }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
    vi.stubGlobal('fetch', fetchMock)

    const req = {
      method: 'POST',
      headers: { authorization: 'Bearer test-session' },
      body: {
        prompt: 'jardim',
        imagemBase64: 'iVBORw0KGgo=',
        canvasWidth: 512,
        canvasHeight: 512,
      },
    }
    const responseData: unknown[] = []
    let responseStatus = 0
    const res = {
      status(status: number) {
        responseStatus = status
        return this
      },
      json(data: unknown) {
        responseData.push(data)
        return this
      },
      setHeader: vi.fn(),
    }

    await handler(req as never, res as never)

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(responseStatus).toBe(200)
    expect(responseData).toEqual([{ imagemBase64: 'generated-image' }])
  })
})
