import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Edit2, Trash2 } from 'lucide-react'
import { useProjectsStore } from '@/store/projectsStore'
import { getPhoto } from '@/lib/idb'

export function ProjectShow() {
  const { projectId: id } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const { projects, loadProjects, deleteProject } = useProjectsStore()

  const [preview, setPreview] = useState<{ url: string | null }>({ url: null })
  const [loading, setLoading] = useState(true)
  const [elementos, setElementos] = useState<any[]>([])
  const [canvasWidth, setCanvasWidth] = useState(1200)
  const [canvasHeight, setCanvasHeight] = useState(800)

  const projeto = projects.find((p) => p.id === id)

  useEffect(() => {
    loadProjects()
  }, [loadProjects])

  // Deriva valores do projeto durante o render para evitar setState em effect
  if (projeto) {
    setCanvasWidth(projeto.canvasWidth ?? 1200)
    setCanvasHeight(projeto.canvasHeight ?? 800)
    setElementos(projeto.documentJson?.elements ?? [])
  }

  useEffect(() => {
    if (!projeto) return

    const carregarFundo = async () => {
      const caminho = projeto.originalImagePath
      if (!caminho) {
        setPreview({ url: null })
        setLoading(false)
        return
      }
      if (caminho.startsWith('http://') || caminho.startsWith('https://')) {
        setPreview({ url: caminho })
        setLoading(false)
        return
      }
      const chave = caminho.startsWith('local://photos/')
        ? caminho.slice('local://photos/'.length)
        : projeto.id
      try {
        const foto = await getPhoto(chave)
        if (foto) {
          setPreview({ url: URL.createObjectURL(foto.blob) })
        }
      } catch (err) {
        console.error('Erro ao carregar imagem de fundo:', err)
      }
      setLoading(false)
    }

    void carregarFundo()
  }, [projeto])

  const aoExcluir = async () => {
    if (!window.confirm('Excluir este projeto? Essa ação não pode ser desfeita.')) return
    await deleteProject(id!)
    navigate('/dashboard')
  }

  const aoEditar = () => {
    navigate(`/editor/${id}`)
  }

  if (loading || !projeto) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: '#6b6375' }}>
        {loading ? 'Carregando projeto…' : 'Projeto não encontrado.'}
        <br />
        <button onClick={() => navigate('/dashboard')} style={{ marginTop: 12, padding: '8px 16px' }}>Voltar ao painel</button>
      </div>
    )
  }

  return (
    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20, minHeight: '100vh', boxSizing: 'border-box' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 28, color: '#31572C' }}>{projeto.name}</h1>
          <p style={{ margin: '4px 0 0', color: '#6b6375', fontSize: 14 }}>
            Última edição: {new Date(projeto.updatedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={aoEditar} style={{ padding: '8px 16px', border: '1px solid #31572C', background: '#31572C', color: '#fff', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}>
            <Edit2 size={16} style={{ marginRight: 6 }} /> Editar
          </button>
          <button onClick={aoExcluir} style={{ padding: '8px 16px', border: '1px solid #b91c1c', background: '#dc2626', color: '#fff', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}>
            <Trash2 size={16} style={{ marginRight: 6 }} /> Excluir
          </button>
        </div>
      </header>

      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', flex: 1, overflow: 'hidden' }}>
        <aside style={{ width: 300, flexShrink: 0, padding: 16, background: '#f4f7f2', borderRadius: 12, border: '1px solid #e5e4e7' }}>
          <h2 style={{ margin: '0 0 12px', fontSize: 16, color: '#31572C' }}>Informações</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 13, color: '#6b6375' }}>Nome</div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{projeto.name}</div>
            <div style={{ fontSize: 13, color: '#6b6375' }}>Canvas</div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{canvasWidth} × {canvasHeight} px</div>
            <div style={{ fontSize: 13, color: '#6b6375' }}>Elementos</div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{elementos.length}</div>
          </div>
          <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
            <button onClick={() => navigate('/dashboard')} style={{ flex: 1, padding: 8, border: '1px solid #d1d5db', background: '#fff', borderRadius: 6, cursor: 'pointer', fontSize: 13 }}>
              Voltar ao painel
            </button>
          </div>
        </aside>

        <main style={{ flex: 1, overflow: 'auto', padding: 20, display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#e5e4e7' }}>
          <div style={{ position: 'relative', width: '100%', height: 'auto', maxWidth: '100%', background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', borderRadius: 8, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            {preview.url ? (
              <img src={preview.url} alt={`Composição de ${projeto.name}`} style={{ width: '100%', height: 'auto', display: 'block' }} />
            ) : (
              <div style={{ width: '100%', minHeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: 16 }}>
                Sem imagem de fundo
              </div>
            )}
            {elementos.length > 0 && (
              <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.6 }}>
                {elementos.map((el, i) => (
                  <div
                    key={el.id}
                    style={{
                      position: 'absolute',
                      left: el.x,
                      top: el.y,
                      width: el.width,
                      height: el.height,
                      border: '2px solid rgba(49, 87, 44, 0.5)',
                      borderRadius: 6,
                      background: 'rgba(220, 252, 231, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 11,
                      color: '#15803d',
                      fontWeight: 600,
                      zIndex: el.zIndex ?? i,
                    }}
                  >
                    🌿
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}