import { useEffect, useState } from 'react'
import { useProjectsStore } from '@/store/projectsStore'
import type { LocalProject } from '@/lib/idb'
import { getPhoto } from '@/lib/idb'
import { downloadProjectPhoto, getProjectPhoto } from '@/lib/projectPhoto'
import { Image as ImageIcon } from 'lucide-react'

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
    <div
      onClick={() => onOpen(project.id)}
      style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 16, border: '1px solid #e5e4e7', borderRadius: 12, background: '#fff' }}
    >
      <div style={{ position: 'relative', width: '100%', height: 150, borderRadius: 8, overflow: 'hidden', background: '#e5e4e7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {previewUrl ? (
          <img src={previewUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt={`Prévia de ${project.name}`} />
        ) : (
          <ImageIcon width={42} height={42} style={{ opacity: 0.3 }} />
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#08060d', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{project.name}</div>
          <button onClick={(e) => { e.stopPropagation(); handleRename() }} style={{ padding: 6, background: '#f4f3ec', border: '1px solid #e5e4e7', borderRadius: 6, cursor: 'pointer', color: '#4b5563', lineHeight: 1 }} title="Renomear" aria-label={`Renomear ${project.name}`}>✎</button>
        </div>
        <div style={{ fontSize: 12, color: '#6b6375' }}>
          Última edição: {new Date(project.updatedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
        <button onClick={(e) => { e.stopPropagation(); void handleSavePhoto() }} disabled={savingPhoto} style={{ flex: 1, padding: 8, border: '1px solid #d1d5db', background: '#fff', borderRadius: 6, fontSize: 13, color: '#374151', fontWeight: 600, cursor: savingPhoto ? 'wait' : 'pointer' }}>{savingPhoto ? 'Salvando…' : 'Salvar foto'}</button>
        <button onClick={(e) => { e.stopPropagation(); duplicateProject(project.id) }} style={{ flex: 1, padding: 8, border: '1px solid #d1d5db', background: '#f4f7f2', borderRadius: 6, fontSize: 13, color: '#2f6b3a', fontWeight: 600, cursor: 'pointer' }}>Duplicar</button>
        <button onClick={(e) => { e.stopPropagation(); handleDelete() }} style={{ flex: 1, padding: 8, border: '1px solid #b91c1c', background: '#dc2626', borderRadius: 6, fontSize: 13, color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Excluir</button>
      </div>
    </div>
  )
}
