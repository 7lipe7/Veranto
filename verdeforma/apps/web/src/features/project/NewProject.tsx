import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProjectsStore } from '@/store/projectsStore'
import { ArrowLeft } from 'lucide-react'
import { CameraCapture } from './CameraCapture'
import './NewProject.css'

export function NewProject() {
  const navigate = useNavigate()
  const { createProject } = useProjectsStore()
  const [name, setName] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Informe o nome do projeto')
      return
    }
    console.log('[NewProject] Enviando criação:', { name, file: file ? `${file.name} (${file.size} bytes, ${file.type})` : null })
    setError('')
    setLoading(true)
    try {
      await createProject(name.trim(), file ?? undefined)
      navigate('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar projeto')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="newproject__page">
      <div className="newproject__header">
        <button className="newproject__back" onClick={() => navigate('/dashboard')}>
          <ArrowLeft width={20} height={20} />
        </button>
        <span className="newproject__title">Novo projeto</span>
      </div>
      <p className="newproject__subtitle">Dê um nome ao projeto e, opcionalmente, envie uma fotografia do local.</p>
      {error && <div className="newproject__error">{error}</div>}
      <form className="newproject__form" onSubmit={handleSubmit}>
        <div className="newproject__field">
          <label className="newproject__label">Nome do projeto</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Jardim dos fundos"
            className="newproject__input"
          />
        </div>
        <div className="newproject__field">
          <label className="newproject__label">Fotografia de referência (opcional)</label>
          <CameraCapture onImageSelected={f => { setFile(f); setPreview(f ? URL.createObjectURL(f) : null) }} />
          {preview && (
            <div className="newproject__preview">
              <img src={preview} alt="" />
            </div>
          )}
          <p className="newproject__hint">No celular, tire foto direto pela câmera ou escolha da galeria. Pode começar sem foto e adicionar depois.</p>
        </div>
        <div className="newproject__actions">
          <button
            type="submit"
            disabled={loading}
            className="newproject__create"
          >
            {loading ? 'Criando...' : 'Criar projeto'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="newproject__cancel"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}
