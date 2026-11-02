import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCatalogStore } from '@/store/catalogStore'
import { ArrowLeft, Camera } from 'lucide-react'
import type { PlantCategory } from '@/types'

const CATEGORIAS: PlantCategory[] = [
  'arvores', 'palmeiras', 'arbustos', 'ornamentais',
  'tropicais', 'forracoes', 'flores', 'vasos', 'pedras', 'caminhos',
]

const LABEL_CATEGORIA: Record<PlantCategory, string> = {
  arvores: 'Árvores',
  palmeiras: 'Palmeiras',
  arbustos: 'Arbustos',
  ornamentais: 'Ornamentais',
  tropicais: 'Tropicais',
  forracoes: 'Forrações',
  flores: 'Flores',
  vasos: 'Vasos',
  pedras: 'Pedras',
  caminhos: 'Caminhos',
}

interface Props {
  aoConcluir?: () => void
}

export function CadastroPlanta({ aoConcluir }: Props = {}) {
  const navigate = useNavigate()
  const { createPlant, loading } = useCatalogStore()

  const [nome, setNome] = useState('')
  const [cientifico, setCientifico] = useState('')
  const [categoria, setCategoria] = useState<PlantCategory>('arvores')
  const [descricao, setDescricao] = useState('')
  const [luz, setLuz] = useState('')
  const [imagemFile, setImagemFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [erro, setErro] = useState('')

  const lidarComArquivo = useCallback((evento: React.ChangeEvent<HTMLInputElement>) => {
    const arquivo = evento.target.files?.[0] ?? null
    setImagemFile(arquivo)
    setErro('')
    if (arquivo) {
      setPreview(URL.createObjectURL(arquivo))
    }
  }, [])

  const removerImagem = useCallback(() => {
    setImagemFile(null)
    setPreview(null)
  }, [])

  const lidarComSalvar = useCallback(async (evento: React.FormEvent) => {
    evento.preventDefault()
    setErro('')

    if (!nome.trim()) {
      setErro('Informe o nome da planta')
      return
    }

    try {
      await createPlant(
        {
          name: nome.trim(),
          scientific_name: cientifico.trim() || null,
          category: categoria,
          image_path: null,
          sunlight: luz.trim() || null,
          mature_size: null,
          description: descricao.trim() || null,
        },
        imagemFile ?? undefined
      )
      if (aoConcluir) {
        aoConcluir()
      } else {
        navigate('/catalogo')
      }
    } catch {
      // O store já define a mensagem de erro
    }
  }, [nome, cientifico, categoria, descricao, luz, imagemFile, createPlant, navigate, aoConcluir])

  const lidarComVoltar = () => {
    if (aoConcluir) return
    navigate('/catalogo')
  }

  return (
    <div style={{ padding: 24, maxWidth: 560, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16, minHeight: '100vh', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button onClick={lidarComVoltar} style={{ padding: 8, background: 'transparent', border: 'none', cursor: 'pointer', color: '#6b6375' }}>
          <ArrowLeft width={20} height={20} />
        </button>
        <span style={{ fontSize: 20, fontWeight: 700 }}>Nova planta</span>
      </div>

      {erro && (
        <div style={{ color: '#dc2626', background: '#fef2f2', padding: 10, borderRadius: 8, border: '1px solid #fecaca', fontSize: 14 }}>
          {erro}
        </div>
      )}

      <form onSubmit={lidarComSalvar} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 14 }}>Nome popular</label>
          <input
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex: Ipê-amarelo"
            style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #e5e4e7', boxSizing: 'border-box', fontSize: 14 }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 14 }}>Nome científico (opcional)</label>
          <input
            value={cientifico}
            onChange={(e) => setCientifico(e.target.value)}
            placeholder="Ex: Handroanthus albus"
            style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #e5e4e7', boxSizing: 'border-box', fontSize: 14 }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 14 }}>Categoria</label>
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value as PlantCategory)}
            style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #e5e4e7', boxSizing: 'border-box', fontSize: 14 }}
          >
            {CATEGORIAS.map((cat) => (
              <option key={cat} value={cat}>{LABEL_CATEGORIA[cat]}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 14 }}>Necessidade de iluminação (opcional)</label>
          <input
            value={luz}
            onChange={(e) => setLuz(e.target.value)}
            placeholder="Ex: sol pleno, meia-sombra"
            style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #e5e4e7', boxSizing: 'border-box', fontSize: 14 }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 14 }}>Descrição (opcional)</label>
          <textarea
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Descreva a planta…"
            rows={3}
            style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #e5e4e7', boxSizing: 'border-box', fontSize: 14 }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, fontSize: 14 }}>Imagem da planta</label>
          <div style={{ border: '2px dashed #e5e4e7', borderRadius: 12, padding: 20, textAlign: 'center', background: '#f4f3ec' }}>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              id="input-imagem"
              onChange={lidarComArquivo}
              style={{ marginBottom: 10 }}
            />
            <label htmlFor="input-imagem" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <Camera width={24} height={24} />
              <span style={{ fontSize: 13, color: '#aa3bff', fontWeight: 600 }}>
                {imagemFile ? 'Trocar imagem' : 'Tirar foto ou escolher arquivo'}
              </span>
            </label>
            {preview && (
              <div style={{ marginTop: 12, textAlign: 'center' }}>
                <img src={preview} alt="Prévia" style={{ width: '100%', maxHeight: 240, objectFit: 'cover', borderRadius: 8 }} />
                <button onClick={removerImagem} style={{ marginTop: 8, background: 'transparent', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: 12 }}>
                  Remover imagem
                </button>
              </div>
            )}
            <p style={{ margin: 0, fontSize: 12, color: '#9ca3af', marginTop: 8 }}>PNG ou JPG</p>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !nome.trim()}
          style={{
            width: '100%',
            padding: 12,
            background: !nome.trim() ? '#e5e4e7' : '#aa3bff',
            color: !nome.trim() ? '#9ca3af' : '#fff',
            border: 'none',
            borderRadius: 8,
            fontWeight: 600,
            cursor: (loading || !nome.trim()) ? 'not-allowed' : 'pointer',
            fontSize: 15,
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? 'Salvando…' : 'Salvar planta'}
        </button>
      </form>

      <p style={{ marginTop: 12, fontSize: 13, color: '#9ca3af', textAlign: 'center' }}>
        A imagem será enviada para o catálogo e poderá ser usada no editor.
      </p>
    </div>
  )
}
