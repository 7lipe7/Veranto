import { getPhoto, putPhoto } from '@/lib/idb'
import { obterUrlFotoProjeto } from '@/lib/supabase'
import type { LocalProject } from '@/lib/idb'

interface ProjectPhoto {
  blob: Blob
  contentType: string
}

function isPublicPhotoUrl(path: string | null): path is string {
  return path?.startsWith('http://') === true || path?.startsWith('https://') === true
}

export async function getProjectPhoto(projectId: string, imagePath: string | null): Promise<ProjectPhoto | null> {
  const photoKey = imagePath?.startsWith('local://photos/')
    ? imagePath.slice('local://photos/'.length)
    : projectId

  const photo = await getPhoto(photoKey)
  if (photo) return photo

  if (photoKey !== projectId) {
    const projectPhoto = await getPhoto(projectId)
    if (projectPhoto) return projectPhoto
  }

  if (!isPublicPhotoUrl(imagePath) || !navigator.onLine) return null

  const url = await obterUrlFotoProjeto(imagePath)
  if (!url) return null

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Não foi possível carregar a foto (HTTP ${response.status}).`)
  }

  const blob = await response.blob()
  const contentType = blob.type || response.headers.get('content-type')?.split(';')[0] || ''
  if (!contentType.startsWith('image/')) {
    throw new Error('O arquivo do projeto não é uma imagem válida.')
  }

  await putPhoto(projectId, blob, contentType)
  return { blob, contentType }
}

export async function downloadProjectPhoto(project: LocalProject): Promise<void> {
  const photo = await getProjectPhoto(project.id, project.originalImagePath)
  if (!photo) {
    throw new Error('Foto indisponível neste dispositivo. Conecte-se à internet para carregá-la antes de usar offline.')
  }

  const extensionByType: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'image/heic': 'heic',
    'image/heif': 'heif',
  }
  const extension = extensionByType[photo.contentType.toLowerCase()] ?? 'jpg'
  const safeName = Array.from(project.name, (character) => {
    const code = character.codePointAt(0) ?? 0
    return /[<>:"/\\|?*]/.test(character) || code <= 0x1f || (code >= 0x7f && code <= 0x9f)
      ? '_'
      : character
  }).join('').trim() || 'foto'
  const objectUrl = URL.createObjectURL(photo.blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = `${safeName}.${extension}`
  document.body.append(link)
  try {
    link.click()
  } finally {
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
  }
}
