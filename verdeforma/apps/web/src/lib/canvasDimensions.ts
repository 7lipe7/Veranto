const TAMANHO_MAXIMO = 1200

export interface CanvasDimensions {
  width: number
  height: number
}

export function getCanvasDimensions(imageWidth: number, imageHeight: number): CanvasDimensions {
  if (!Number.isFinite(imageWidth) || !Number.isFinite(imageHeight) || imageWidth <= 0 || imageHeight <= 0) {
    throw new Error('A foto não possui dimensões válidas.')
  }

  const scale = Math.min(1, TAMANHO_MAXIMO / Math.max(imageWidth, imageHeight))
  return {
    width: Math.max(1, Math.round(imageWidth * scale)),
    height: Math.max(1, Math.round(imageHeight * scale)),
  }
}

export async function getCanvasDimensionsFromFile(file?: File): Promise<CanvasDimensions> {
  if (!file) return { width: 1200, height: 800 }

  const imageUrl = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = imageUrl
    await image.decode()
    return getCanvasDimensions(image.naturalWidth, image.naturalHeight)
  } finally {
    URL.revokeObjectURL(imageUrl)
  }
}
