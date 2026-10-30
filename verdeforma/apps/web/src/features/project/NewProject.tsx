import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProjectsStore } from '@/store/projectsStore'
import { ArrowLeft } from 'lucide-react'

export function NewProject() {
  const navigate = useNavigate()
  const { createProject } = useProjectsStore()
  const [name, setName] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleFile = (e: any) => {
    const f = e.target.files?.[0] ?? null
    setFile(f)
    setPreview(f ? URL.createObjectURL(f) : null)
  }

  const handleSubmit = async (e: any) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Informe o nome do projeto')
      return
    }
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
    <div style={{ padding: 24, maxWidth: 520, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16, minHeight: '100vh' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button onClick={() => navigate('/dashboard')} style={{ padding: 8, background: 'transparent', border: 'none', cursor: 'pointer', color: '#6b6375' }}><ArrowLeft width={20} height={20} /></button>
        <span style={{ fontSize: 20, fontWeight: 700 }}>Novo projeto</span>
      </div>
      <p style={{ fontSize: 14, color: '#6b6375' }}>Dê um nome ao projeto e, opcionalmente, envie uma fotografia do local.</p>
      {error && <div style={{ color: '#dc2626', background: '#fef2f2', padding: 10, borderRadius: 8, fontSize: 14 }}>{error}</div>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div>
          <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 14 }}>Nome do projeto</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Jardim dos fundos"
            style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #e5e4e7', boxSizing: 'border-box', fontSize: 14 }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 14 }}>Fotografia de referência (opcional)</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFile}
            style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #e5e4e7', background: '#f4f3ec', fontSize: 14 }}
          />
          {preview && (
            <div style={{ marginTop: 10, width: '100%', height: 200, borderRadius: 8, overflow: 'hidden', border: '1px solid #e5e4e7', background: '#e5e4e7' }}>
              <img src={preview} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
            </div>
          )}
          <p style={{ marginTop: 6, fontSize: 13, color: '#6b6375' }}>PNG ou JPG. Pode começar sem foto e adicionar depois.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
          <button
            type="submit"
            disabled={loading}
            style={{ flex: 1, padding: 12, background: '#aa3bff', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', fontSize: 15, opacity: loading ? 0.7 : 1 }}
          >
            {loading ? 'Criando...' : 'Criar projeto'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            style={{ padding: '0 16px', background: '#f4f3ec', border: '1px solid #e5e4e7', borderRadius: 8, fontSize: 14, cursor: 'pointer' }}
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}
