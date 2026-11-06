import { useEffect, useState } from 'react'
import { useCatalogStore } from '@/store/catalogStore'
import { Search, Menu, LayoutDashboard, Plus, Trash2, Camera } from 'lucide-react'
import type { Plant } from '@/types'
import { obterUrlImagemPlanta } from '@/lib/supabase'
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

  useEffect(() => {
    carregarPlantas()
  }, [carregarPlantas])

  const plantasFiltradas = obterFiltradas()
  const categorias = Array.from(new Set(plantas.map((planta) => planta.category)))

  const excluirPlantaConfirmada = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta planta?') === false) return
    try {
      await useCatalogStore.getState().deletePlant(id)
    } catch (err) {
      console.error('Erro ao excluir planta:', err)
      alert('Erro ao excluir planta: ' + (err instanceof Error ? err.message : 'Ocorreu um erro'))
    }
  }

  const handleAdicionarFoto = async (plantaId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const store = useCatalogStore.getState()
      await store.updatePlant(plantaId, {}, file)
    } catch (err) {
      console.error('Erro ao adicionar foto:', err)
      alert('Erro ao adicionar foto: ' + (err instanceof Error ? err.message : 'Ocorreu um erro'))
    } finally {
      event.target.value = ''
    }
  }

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
                  <img src={obterUrlImagemPlanta(planta.image_path) ?? undefined} alt={planta.name} />
                ) : (
                  <span>{ICONES_CATEGORIAS[planta.category] || '🌿'}</span>
                )}
              </div>
              <span className="painel-catalogo__nome-planta">{planta.name}</span>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
