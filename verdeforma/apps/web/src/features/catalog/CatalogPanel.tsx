import { useEffect, useState } from 'react'
import { useCatalogStore } from '@/store/catalogStore'
import { Search, Menu, LayoutDashboard } from 'lucide-react'
import type { Plant } from '@/types'

const CATEGORY_LABELS: Record<string, string> = {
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

const CATEGORY_ICONS: Record<string, string> = {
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

interface CatalogPanelProps {
  onAddPlant: (plant: Plant) => void
}

export function CatalogPanel({ onAddPlant }: CatalogPanelProps) {
  const { plants, loading, error, search, category, setSearch, setCategory, loadPlants, getFiltered } = useCatalogStore()

  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false)

  useEffect(() => {
    loadPlants()
  }, [loadPlants])

  const filtered = getFiltered()
  const categories = Array.from(new Set(plants.map((p) => p.category)))

  if (loading) {
    return (
      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10, color: '#6b6375' }}>
        Carregando catálogo…
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: 20, color: '#dc2626', background: '#fef2f2', borderRadius: 8, border: '1px solid #fecaca' }}>
        {error}
      </div>
    )
  }

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, background: '#fff', borderRight: '1px solid #e5e4e7', minWidth: 280 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <LayoutDashboard width={20} height={20} style={{ color: '#6b6375' }} />
        <span style={{ fontSize: 16, fontWeight: 700, color: '#08060d' }}>Catálogo de plantas</span>
      </div>
      <div style={{ position: 'relative' }}>
        <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#6b6375' }} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar planta…"
          style={{ width: '100%', padding: '8px 10px 8px 34px', border: '1px solid #e5e4e7', borderRadius: 6, fontSize: 13, boxSizing: 'border-box' }}
        />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <button
          onClick={() => setCategoryMenuOpen(!categoryMenuOpen)}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px', border: '1px solid #e5e4e7', borderRadius: 6, background: '#fff', cursor: 'pointer', fontSize: 13 }}
        >
          <Menu width={14} height={14} />
          <span>{category ? CATEGORY_LABELS[category] || category : 'Todas as categorias'}</span>
        </button>
      </div>
      {categoryMenuOpen && (
        <div style={{ position: 'absolute', marginTop: 8, border: '1px solid #e5e4e7', borderRadius: 6, background: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', zIndex: 50, width: '100%' }}>
          <button
            onClick={() => { setCategory(null); setCategoryMenuOpen(false) }}
            style={{ width: '100%', padding: '8px 12px', border: 'none', background: category === null ? '#f3e8ff' : 'transparent', textAlign: 'left', cursor: 'pointer', fontSize: 13, color: '#08060d' }}
          >
            Todas as categorias
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => { setCategory(cat); setCategoryMenuOpen(false) }}
              style={{ width: '100%', padding: '8px 12px', border: 'none', background: category === cat ? '#f3e8ff' : 'transparent', textAlign: 'left', cursor: 'pointer', fontSize: 13, color: '#08060d' }}
            >
              {CATEGORY_ICONS[cat]} {CATEGORY_LABELS[cat] || cat}
            </button>
          ))}
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 10, flex: 1, overflowY: 'auto' }}>
        {filtered.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', padding: 20, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>
            Nenhuma planta encontrada
          </div>
        ) : (
          filtered.map((plant) => (
            <button
              key={plant.id}
              onClick={() => onAddPlant(plant)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                padding: 10,
                border: '1px solid #e5e4e7',
                borderRadius: 8,
                background: '#fff',
                cursor: 'pointer',
                transition: 'border-color 0.2s',
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#aa3bff' }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = '#e5e4e7' }}
            >
              <div style={{ width: 56, height: 56, borderRadius: 8, background: '#f4f3ec', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                {plant.image_path ? (
                  <img src={plant.image_path} alt={plant.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontSize: 24 }}>{CATEGORY_ICONS[plant.category] || '🌿'}</span>
                )}
              </div>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#08060d', textAlign: 'center', lineHeight: 1.3 }}>{plant.name}</span>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
