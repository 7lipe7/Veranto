import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { useProjectsStore } from '@/store/projectsStore'
import type { LocalProject } from '@/lib/idb'
import { getPhoto } from '@/lib/idb'
import { downloadProjectPhoto, getProjectPhoto } from '@/lib/projectPhoto'
import { Image as ImageIcon } from 'lucide-react'
import './ProjectCard.css'

const LOG_PREFIX = '[ProjectCard]'
const LOCAL_PHOTO_PREFIX = 'local://photos/'

function isPublicUrl(caminho: string): boolean {
  return caminho.startsWith('http://') || caminho.startsWith('https://')
}

function isLocalPhotoPath(caminho: string): boolean {
  return caminho.startsWith(LOCAL_PHOTO_PREFIX)
}

function extrairChaveFoto(caminho: string): string {
  return caminho.slice(LOCAL_PHOTO_PREFIX.length)
}

interface ProjectPreviewReturn {
  previewUrl: string | null
  loading: boolean
  error: string | null
  handleImageError: () => void
}

/**
 * Resolve a URL de pré-visualização da imagem do projeto.
 *
 * Ordem de resolução:
 * 1. Sem caminho → IndexedDB por project.id
 * 2. URL pública (http/https) → usada diretamente
 * 3. local://photos/<chave> → IndexedDB pela chave, com fallback para project.id
 * 4. Caminho não reconhecido → IndexedDB por project.id
 *
 * Encapsula toda a lógica de carregamento (antes duplicada em 3 branches do
 * useEffect e novamente no onError), gerencia revogação de ObjectURLs e
 * garante que respostas de requisições obsoletas não setem estado após o
 * desmontagem ou troca de projeto.
 */
function useProjectPreviewImage(project: LocalProject): ProjectPreviewReturn {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  // Começa carregando para evitar piscar do ícone de placeholder antes do effect iniciar
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const revokeRef = useRef<string | null>(null)
  const requestRef = useRef(0)
  const mountedRef = useRef(true)
  const fallbackAttemptedRef = useRef(false)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const revokeCurrent = useCallback(() => {
    if (revokeRef.current) {
      URL.revokeObjectURL(revokeRef.current)
      revokeRef.current = null
    }
  }, [])

  const definirEstado = useCallback(
    (url: string | null, erro: string | null, estaCarregando: boolean) => {
      if (!mountedRef.current) return
      setPreviewUrl(url)
      setError(erro)
      setLoading(estaCarregando)
    },
    [],
  )

  useEffect(() => {
    const requestId = ++requestRef.current
    let cancelado = false

    async function carregarImagem() {
      const imagePath = project.originalImagePath

      const finalizar = (
        foto: { blob: Blob; contentType: string } | null,
        erro: string | null,
      ) => {
        if (cancelado || !mountedRef.current || requestId !== requestRef.current) return
        if (foto) {
          // Revoga a URL anterior antes de criar a nova (evita vazar Blob URLs)
          revokeCurrent()
          const url = URL.createObjectURL(foto.blob)
          revokeRef.current = url
          definirEstado(url, null, false)
        } else {
          definirEstado(null, erro, false)
        }
      }

      try {
        // 1. Sem caminho definido → tenta direto pelo project.id
        if (!imagePath) {
          console.log(`${LOG_PREFIX} Sem caminho de imagem, buscando por project.id:`, project.id)
          setLoading(true)
          setError(null)
          const foto = await getPhoto(project.id)
          finalizar(foto, null)
          return
        }

        // 2. URL pública → usa diretamente
        if (isPublicUrl(imagePath)) {
          console.log(`${LOG_PREFIX} Carregando URL pública:`, imagePath, 'projeto:', project.id)
          if (cancelado || !mountedRef.current || requestId !== requestRef.current) return
          void getProjectPhoto(project.id, imagePath).catch((err) => {
            console.error(`${LOG_PREFIX} Erro ao armazenar foto para uso offline:`, err)
          })
          revokeCurrent()
          definirEstado(imagePath, null, false)
          return
        }

        // 3. Referência local do IndexedDB (local://photos/<chave>)
        if (isLocalPhotoPath(imagePath)) {
          setLoading(true)
          setError(null)
          const chaveFoto = extrairChaveFoto(imagePath)

          let foto = await getPhoto(chaveFoto)
          if (!foto && chaveFoto !== project.id) {
            console.log(`${LOG_PREFIX} Tentando fallback com project.id:`, project.id)
            foto = await getPhoto(project.id)
          }
          finalizar(foto, 'Foto não encontrada localmente')
          return
        }

        // 4. Caminho não reconhecido → fallback por project.id
        console.log(
          `${LOG_PREFIX} Caminho de imagem não reconhecido, tentando IndexedDB por project.id:`,
          imagePath,
          project.id,
        )
        setLoading(true)
        setError(null)
        const foto = await getPhoto(project.id)
        finalizar(foto, null)
      } catch (err) {
        console.error(`${LOG_PREFIX} Erro ao carregar imagem:`, err)
        if (!cancelado && mountedRef.current && requestId === requestRef.current) {
          definirEstado(null, 'Erro ao carregar imagem', false)
        }
      }
    }

    carregarImagem()

    return () => {
      cancelado = true
      revokeCurrent()
    }
  }, [project.id, project.originalImagePath, revokeCurrent, definirEstado])

  /**
   * Acionado quando a imagem falha ao renderizar (ex.: URL pública indisponível).
   * Tenta recuperar a foto do IndexedDB pelo project.id, protegido contra
   * loops infinitos de retry via fallbackAttemptedRef.
   */
  const handleImageError = useCallback(async () => {
    if (!mountedRef.current || fallbackAttemptedRef.current) return
    fallbackAttemptedRef.current = true

    // Revoga a URL que falhou (no-op se não for um ObjectURL)
    revokeCurrent()
    setPreviewUrl(null)
    setLoading(true)
    setError(null)

    try {
      const foto = await getPhoto(project.id)
      if (!mountedRef.current) return
      if (foto) {
        const url = URL.createObjectURL(foto.blob)
        revokeRef.current = url
        setPreviewUrl(url)
        setLoading(false)
        setError(null)
        console.log(`${LOG_PREFIX} Foto recuperada do IndexedDB após falha de URL:`, project.id)
      } else {
        setLoading(false)
        setError('Falha ao exibir imagem')
      }
    } catch (err) {
      console.error(`${LOG_PREFIX} Erro ao recuperar foto do IndexedDB:`, err)
      if (mountedRef.current) {
        setLoading(false)
        setError('Falha ao exibir imagem')
      }
    }
  }, [project.id, revokeCurrent])

  return { previewUrl, loading, error, handleImageError }
}

interface ProjectCardProps {
  project: LocalProject
  onOpen: (id: string) => void
}

function ProjectCard({ project, onOpen }: ProjectCardProps) {
  const { previewUrl, loading, error, handleImageError } = useProjectPreviewImage(project)
  const [savingPhoto, setSavingPhoto] = useState(false)

  const { updateProjectName, duplicateProject, deleteProject } = useProjectsStore()

  const dataAtualizada = new Date(project.updatedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })

  const handleRename = useCallback(() => {
    const name = window.prompt('Novo nome do projeto', project.name)
    if (name && name.trim() && name.trim() !== project.name) {
      updateProjectName(project.id, name.trim())
    }
  }, [project.id, project.name, updateProjectName])

  const handleDelete = useCallback(async () => {
    if (!window.confirm('Excluir este projeto? Essa ação não pode ser desfeita.')) return
    await deleteProject(project.id)
  }, [project.id, deleteProject])

  const handleSavePhoto = useCallback(async () => {
    setSavingPhoto(true)
    try {
      await downloadProjectPhoto(project)
    } catch (err) {
      console.error(`${LOG_PREFIX} Erro ao salvar foto:`, err)
      window.alert(err instanceof Error ? err.message : 'Não foi possível salvar a foto.')
    } finally {
      setSavingPhoto(false)
    }
  }, [project])

  return (
    <div className="projectcard__card" onClick={() => onOpen(project.id)}>
      <div className="projectcard__preview-wrapper">
        {loading ? (
          <div className="projectcard__loading">Carregando…</div>
        ) : previewUrl ? (
          <img
            className="projectcard__preview-img"
            src={previewUrl}
            alt={`Pré-visualização de ${project.name}`}
            onError={handleImageError}
            decoding="async"
            loading="lazy"
          />
        ) : error ? (
          <div className="projectcard__placeholder projectcard__placeholder--error">{error}</div>
        ) : (
          <ImageIcon className="projectcard__placeholder" />
        )}
      </div>
      <div className="projectcard__info">
        <div className="projectcard__header-row">
          <div className="projectcard__name">{project.name}</div>
          <button
            className="projectcard__rename-icon"
            onClick={(e) => {
              e.stopPropagation()
              handleRename()
            }}
            title="Renomear"
            aria-label={`Renomear ${project.name}`}
          >
            ✎
          </button>
        </div>
        <div className="projectcard__date">Última edição: {dataAtualizada}</div>
      </div>
      <div className="projectcard__actions">
        <button
          className="projectcard__btn projectcard__btn--save"
          onClick={(e) => {
            e.stopPropagation()
            void handleSavePhoto()
          }}
          disabled={savingPhoto}
        >
          {savingPhoto ? 'Salvando…' : 'Salvar foto'}
        </button>
        <button
          className="projectcard__btn projectcard__btn--duplicate"
          onClick={(e) => {
            e.stopPropagation()
            duplicateProject(project.id)
          }}
        >
          Duplicar
        </button>
        <button
          className="projectcard__btn projectcard__btn--delete"
          onClick={(e) => {
            e.stopPropagation()
            handleDelete()
          }}
        >
          Excluir
        </button>
      </div>
    </div>
  )
}

export { ProjectCard }
export default memo(
  ProjectCard,
  (prev: ProjectCardProps, next: ProjectCardProps) =>
    prev.project.id === next.project.id &&
    prev.project.name === next.project.name &&
    prev.project.updatedAt === next.project.updatedAt &&
    prev.project.originalImagePath === next.project.originalImagePath &&
    prev.onOpen === next.onOpen,
)
