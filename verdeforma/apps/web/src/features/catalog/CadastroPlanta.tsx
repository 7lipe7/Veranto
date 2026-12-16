import { useState, useCallback, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCatalogStore } from '@/store/catalogStore'
import { ArrowLeft, Camera } from 'lucide-react'
import type { PlantCategory } from '@/types'
import './CadastroPlanta.css'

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
  const previewUrlRef = useRef<string | null>(null)

  const revogarPreview = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => revogarPreview()
  }, [revogarPreview])

  const lidarComArquivo = useCallback((evento: React.ChangeEvent<HTMLInputElement>) => {
    const arquivo = evento.target.files?.[0] ?? null
    if (arquivo && !['image/jpeg', 'image/png', 'image/webp'].includes(arquivo.type)) {
      evento.target.value = ''
      setImagemFile(null)
      revogarPreview()
      setPreview(null)
      setErro('Selecione uma imagem PNG, JPG ou WebP')
      return
    }
    setImagemFile(arquivo)
    setErro('')
    revogarPreview()
    if (arquivo) {
      const url = URL.createObjectURL(arquivo)
      previewUrlRef.current = url
      setPreview(url)
    }
  }, [revogarPreview])

  const removerImagem = useCallback(() => {
    revogarPreview()
    setImagemFile(null)
    setPreview(null)
  }, [revogarPreview])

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
    <div className="cadastro-planta__container">
      <div className="cadastro-planta__cabecalho">
        <button onClick={lidarComVoltar} className="cadastro-planta__voltar">
          <ArrowLeft width={20} height={20} />
        </button>
        <span className="cadastro-planta__titulo">Nova planta</span>
      </div>

      {erro && (
        <div className="cadastro-planta__erro">{erro}</div>
      )}

      <form className="cadastro-planta__form" onSubmit={lidarComSalvar}>
        <div className="cadastro-planta__campo">
          <label className="cadastro-planta__label">Nome popular</label>
          <input
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="cadastro-planta__input"
            placeholder="Ex: Ipê-amarelo"
          />
        </div>

        <div className="cadastro-planta__campo">
          <label className="cadastro-planta__label">Nome científico (opcional)</label>
          <input
            value={cientifico}
            onChange={(e) => setCientifico(e.target.value)}
            className="cadastro-planta__input"
            placeholder="Ex: Handroanthus albus"
          />
        </div>

        <div className="cadastro-planta__campo">
          <label className="cadastro-planta__label">Categoria</label>
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value as PlantCategory)}
            className="cadastro-planta__select"
          >
            {CATEGORIAS.map((cat) => (
              <option key={cat} value={cat}>{LABEL_CATEGORIA[cat]}</option>
            ))}
          </select>
        </div>

        <div className="cadastro-planta__campo">
          <label className="cadastro-planta__label">Necessidade de iluminação (opcional)</label>
          <input
            value={luz}
            onChange={(e) => setLuz(e.target.value)}
            className="cadastro-planta__input"
            placeholder="Ex: sol pleno, meia-sombra"
          />
        </div>

        <div className="cadastro-planta__campo">
          <label className="cadastro-planta__label">Descrição (opcional)</label>
          <textarea
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            className="cadastro-planta__textarea"
            placeholder="Descreva a planta…"
            rows={3}
          />
        </div>

        <div className="cadastro-planta__campo">
          <label className="cadastro-planta__label">Imagem da planta</label>
          <div className="cadastro-planta__upload">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              id="input-imagem"
              onChange={lidarComArquivo}
            />
            <label htmlFor="input-imagem" className="cadastro-planta__upload-label">
              <Camera width={24} height={24} />
              <span>{imagemFile ? 'Trocar imagem' : 'Tirar foto ou escolher arquivo'}</span>
            </label>
            {preview && (
              <div className="cadastro-planta__preview">
                <img
                  src={preview}
                  alt="Prévia"
                  onError={() => setErro('Não foi possível carregar a prévia desta imagem')}
                />
                <button type="button" onClick={removerImagem} className="cadastro-planta__remover">Remover imagem</button>
              </div>
            )}
            <p className="cadastro-planta__suporta">PNG ou JPG</p>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !nome.trim()}
          className={`cadastro-planta__botao-salvar ${!nome.trim() ? 'cadastro-planta__botao-salvar--invalido' : 'cadastro-planta__botao-salvar--valido'} ${loading ? 'cadastro-planta__botao-salvar--carregando' : ''}`}
        >
          {loading ? 'Salvando…' : 'Salvar planta'}
        </button>
      </form>

      <p className="cadastro-planta__nota">
        A imagem será enviada para o catálogo e poderá ser usada no editor.
      </p>
    </div>
  )
}
