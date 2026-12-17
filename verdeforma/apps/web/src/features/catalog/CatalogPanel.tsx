import { useEffect, useState } from 'react'
import { useCatalogStore } from '@/store/catalogStore'
import { Search, Menu, LayoutDashboard, Plus, Trash2 } from 'lucide-react'
import type { Plant } from '@/types'
import { obterUrlImagemPlanta } from '@/lib/supabase'
import { showAlert } from '@/lib/swal'
import './CatalogPanel.css'

const NOMES_CATEGORIAS: Record<string, string> = {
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

const ICONES_CATEGORIAS: Record<string, string> = {
  arvores: '🌳',
  palmeiras: '🌴',
  arbustos: '🌿',
  ornamentais: '🪴',
  tropicais: '🌺',
  forracoes: '🍃',
  flores: '🌸',
  vasos: '🏺',
  pedras: '🪨',
  caminhos: '🛤️',
}

interface PropriedadesPainelCatalogo {
  aoAdicionarPlanta: (planta: Plant) => void
  aoCadastrarPlanta: () => void
}

export function CatalogPanel({ aoAdicionarPlanta, aoCadastrarPlanta }: PropriedadesPainelCatalogo) {
  const {
    plants: plantas,
    loading: carregando,
    error: erro,
    search: busca,
    category: categoria,
    setSearch: definirBusca,
    setCategory: definirCategoria,
    loadPlants: carregarPlantas,
    getFiltered: obterFiltradas,
  } = useCatalogStore()

  const [menuCategoriasAberto, setMenuCategoriasAberto] = useState(false)
  const [imagensUrl, setImagensUrl] = useState<Record<string, string>>({})

  useEffect(() => {
    carregarPlantas()
  }, [carregarPlantas])

  // Pré-carrega URLs assinadas para as plantas visíveis
  useEffect(() => {
    let ativo = true
    const carregarUrls = async () => {
      const urls: Record<string, string> = {}
      for (const planta of obterFiltradas()) {
        if (planta.image_path) {
          const url = await obterUrlImagemPlanta(planta.image_path)
          if (url) urls[planta.image_path] = url
        }
      }
      if (ativo) setImagensUrl(urls)
    }
    void carregarUrls()
    return () => {
      ativo = false
    }
  }, [plantas, busca, categoria, obterFiltradas])

  const excluirPlanta = async (id: string) => {
    const confirmado = await showAlert.confirm('Tem certeza que deseja excluir esta planta?')
    if (!confirmado) return
    try {
      await useCatalogStore.getState().deletePlant(id)
    } catch (err) {
      showAlert.error('Erro ao excluir planta', err instanceof Error ? err.message : 'Ocorreu um erro')
    }
  }

  const plantasFiltradas = obterFiltradas()
  const categorias = Array.from(new Set(plantas.map((planta) => planta.category)))

  if (carregando) return <div className="painel-catalogo__mensagem">Carregando catálogo…</div>

  if (erro) return <div className="painel-catalogo__erro">{erro}</div>

  return (
    <div className="painel-catalogo">
      <div className="painel-catalogo__titulo">
        <LayoutDashboard size={20} />
        <span>Catálogo de plantas</span>
        <button onClick={aoCadastrarPlanta} className="painel-catalogo__botao-novo">
          <Plus size={16} /> Nova planta
        </button>
      </div>
      <div className="painel-catalogo__busca">
        <Search size={16} />
        <input
          value={busca}
          onChange={(evento) => definirBusca(evento.target.value)}
          placeholder="Buscar planta…"
        />
      </div>
      <div className="painel-catalogo__filtro">
        <button
          onClick={() => setMenuCategoriasAberto(!menuCategoriasAberto)}
        >
          <Menu size={14} />
          <span>{categoria ? NOMES_CATEGORIAS[categoria] || categoria : 'Todas as categorias'}</span>
        </button>
        {menuCategoriasAberto && (
          <div className="painel-catalogo__opcoes">
            <button
              className={categoria === null ? 'painel-catalogo__opcao painel-catalogo__opcao--selecionada' : 'painel-catalogo__opcao'}
              onClick={() => { definirCategoria(null); setMenuCategoriasAberto(false) }}
            >
              Todas as categorias
            </button>
            {categorias.map((itemCategoria) => (
              <button
                key={itemCategoria}
                className={categoria === itemCategoria ? 'painel-catalogo__opcao painel-catalogo__opcao--selecionada' : 'painel-catalogo__opcao'}
                onClick={() => { definirCategoria(itemCategoria); setMenuCategoriasAberto(false) }}
              >
                {ICONES_CATEGORIAS[itemCategoria]} {NOMES_CATEGORIAS[itemCategoria] || itemCategoria}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="painel-catalogo__grade">
        {plantasFiltradas.length === 0 ? (
          <div className="painel-catalogo__vazio">
            Nenhuma planta encontrada
          </div>
        ) : (
          plantasFiltradas.map((planta) => (
            <button
              key={planta.id}
              onClick={() => aoAdicionarPlanta(planta)}
              className="painel-catalogo__planta"
            >
              <div className="painel-catalogo__miniatura">
                {planta.image_path ? (
                  <>
                    <span aria-hidden="true">{ICONES_CATEGORIAS[planta.category] || '🌿'}</span>
                    {imagensUrl[planta.image_path] && (
                      <img
                        src={imagensUrl[planta.image_path]}
                        alt={planta.name}
                        onError={(evento) => {
                          evento.currentTarget.style.display = 'none'
                        }}
                      />
                    )}
                  </>
                ) : (
                  <span>{ICONES_CATEGORIAS[planta.category] || '🌿'}</span>
                )}
              </div>
              <span className="painel-catalogo__nome-planta">{planta.name}</span>
            <button
              onClick={(e) => {
                e.stopPropagation()
                excluirPlanta(planta.id)
              }}
              className="painel-catalogo__remover"
              title="Remover planta"
            >
              <Trash2 size={12} />
            </button>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
