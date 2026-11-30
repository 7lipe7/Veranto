import { describe, expect, it } from 'vitest'
import { getCanvasDimensions } from '@/lib/canvasDimensions'

describe('getCanvasDimensions', () => {
  it('preserves landscape image proportions while limiting the longest edge', () => {
    expect(getCanvasDimensions(4032, 3024)).toEqual({ width: 1200, height: 900 })
  })

  it('preserves portrait image proportions while limiting the longest edge', () => {
    expect(getCanvasDimensions(3024, 4032)).toEqual({ width: 900, height: 1200 })
  })

  it('does not upscale smaller images', () => {
    expect(getCanvasDimensions(640, 480)).toEqual({ width: 640, height: 480 })
  })

  it('rejects invalid image dimensions', () => {
    expect(() => getCanvasDimensions(0, 480)).toThrow('A foto não possui dimensões válidas.')
  })
})
