import { CatalogPanel } from '@/features/catalog/CatalogPanel'
import './CatalogoEditor.css'

interface PropriedadesCatalogoEditor {
  emDispositivoMovel: boolean
  aberto: boolean
  aoFechar: () => void
  aoAdicionarPlanta: Parameters<typeof CatalogPanel>[0]['aoAdicionarPlanta']
  aoCadastrarPlanta: Parameters<typeof CatalogPanel>[0]['aoCadastrarPlanta']
}

export function CatalogoEditor({ emDispositivoMovel, aberto, aoFechar, aoAdicionarPlanta, aoCadastrarPlanta }: PropriedadesCatalogoEditor) {
  if (!aberto) return null

  return (
    <aside className={`editor-catalogo${emDispositivoMovel ? ' editor-catalogo--mobile' : ''}`}>
      <div className="editor-catalogo__cabecalho">
        {emDispositivoMovel && <button className="editor-catalogo__fechar" onClick={aoFechar} aria-label="Fechar catálogo">✕</button>}
        <span>{emDispositivoMovel ? 'Catálogo de plantas' : 'Catálogo'}</span>
        {!emDispositivoMovel && <button className="editor-catalogo__fechar" onClick={aoFechar} aria-label="Fechar catálogo" title="Fechar">✕</button>}
      </div>
      <CatalogPanel aoAdicionarPlanta={aoAdicionarPlanta} aoCadastrarPlanta={aoCadastrarPlanta} />
    </aside>
  )
}
