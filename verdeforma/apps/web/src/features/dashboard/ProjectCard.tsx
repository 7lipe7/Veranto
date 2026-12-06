import { useEffect, useState } from 'react'
import { useProjectsStore } from '@/store/projectsStore'
import type { LocalProject } from '@/lib/idb'
import { getPhoto } from '@/lib/idb'
import { downloadProjectPhoto, getProjectPhoto } from '@/lib/projectPhoto'
import { Image as ImageIcon } from 'lucide-react'
import './ProjectCard.css'

export function ProjectCard({ project, onOpen }: { project: LocalProject; onOpen: (id: string) => void }) {
  const [preview, setPreview] = useState<{ projectId: string; imagePath: string | null; url: string } | null>(null)
  const [savingPhoto, setSavingPhoto] = useState(false)
  const previewUrl =
    preview?.projectId === project.id && preview.imagePath === project.originalImagePath
      ? preview.url
      : null
  const { updateProjectName, duplicateProject, deleteProject } = useProjectsStore()

  useEffect(() => {
    let cancelled = false
    let objectUrl: string | null = null
    const imagePath = project.originalImagePath

    async function loadPreview() {
      if (imagePath?.startsWith('http://') || imagePath?.startsWith('https://')) {
        setPreview({ projectId: project.id, imagePath, url: imagePath })
        void getProjectPhoto(project.id, imagePath).catch((error) => {
          console.error('Erro ao armazenar foto do projeto para uso offline:', error)
        })
        return
      }

      const photoKey = imagePath?.startsWith('local://photos/')
        ? imagePath.slice('local://photos/'.length)
        : project.id

      try {
        let photo = await getPhoto(photoKey)
        if (!photo && photoKey !== project.id) {
          photo = await getPhoto(project.id)
        }

        if (!cancelled && photo) {
          objectUrl = URL.createObjectURL(photo.blob)
          setPreview({ projectId: project.id, imagePath, url: objectUrl })
        }
      } catch (error) {
        console.error('Erro ao carregar prévia do projeto:', error)
      }
    }

    void loadPreview()

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [project.id, project.originalImagePath])

  const handleRename = () => {
    const name = window.prompt('Novo nome do projeto', project.name)
    if (name && name.trim() && name.trim() !== project.name) {
      updateProjectName(project.id, name.trim())
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Excluir este projeto? Essa ação não pode ser desfeita.')) return
    await deleteProject(project.id)
  }

  const handleSavePhoto = async () => {
    setSavingPhoto(true)
    try {
      await downloadProjectPhoto(project)
    } catch (error) {
      console.error('Erro ao salvar foto do projeto:', error)
      window.alert(error instanceof Error ? error.message : 'Não foi possível salvar a foto.')
    } finally {
      setSavingPhoto(false)
    }
  }

  return (
    <div className="project-card" onClick={() => onOpen(project.id)}>
      <div className="project-card__image">
        {previewUrl ? (
          <img src={previewUrl} alt={`Prévia de ${project.name}`} />
        ) : (
          <ImageIcon className="project-card__placeholder" width={42} height={42} />
        )}
      </div>
      <div className="project-card__details">
        <div className="project-card__header">
          <div className="project-card__name">{project.name}</div>
          <button
            className="project-card__rename-btn"
            onClick={(e) => { e.stopPropagation(); handleRename() }}
            title="Renomear"
            aria-label={`Renomear ${project.name}`}
          >
            ✎
          </button>
        </div>
        <div className="project-card__date">
          Última edição: {new Date(project.updatedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
        </div>
      </div>
      <div className="project-card__actions">
        <button
          className="project-card__save-photo-btn"
          onClick={(e) => { e.stopPropagation(); void handleSavePhoto() }}
          disabled={savingPhoto}
        >
          {savingPhoto ? 'Salvando…' : 'Salvar foto'}
        </button>
        <button
          className="project-card__duplicate-btn"
          onClick={(e) => { e.stopPropagation(); duplicateProject(project.id) }}
        >
          Duplicar
        </button>
        <button
          className="project-card__delete-btn"
          onClick={(e) => { e.stopPropagation(); handleDelete() }}
        >
          Excluir
        </button>
      </div>
    </div>
  )
}
