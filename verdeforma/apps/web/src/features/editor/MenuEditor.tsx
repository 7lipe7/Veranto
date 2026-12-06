import { ArrowLeft, Copy, Download, Home, Image as IconeImagem, Lock, Pencil, Plus, Redo, Scissors, Trash2, Undo, Unlock, Zap } from 'lucide-react'
import type { CanvasElement } from '@/types'
import './MenuEditor.css'

interface PropriedadesMenuEditor {
  nomeProjeto: string
  elementos: CanvasElement[]
  temImagemFundo: boolean
  fundoBloqueado: boolean
  idSelecionado: string | null
  emDispositivoMovel: boolean
  aberto: boolean
  catalogoAberto: boolean
  aoVoltar: () => void
  aoAbrirMenu: () => void
  aoFecharMenu: () => void
  aoAdicionar: () => void
  aoAlternarCatalogo: () => void
  aoGerarImagemIA: () => void
  aoDesfazer: () => void
  aoRefazer: () => void
  aoSalvar: () => void
  aoExportar: () => void
  aoSelecionar: (id: string) => void
  aoDuplicar: (id: string) => void
  aoExcluir: (id: string) => void
  aoAlternarBloqueio: (id: string) => void
  aoAlternarBloqueioFundo: () => void
  aoRemoverFundo: () => void
  }

export function MenuEditor({
  nomeProjeto,
  elementos,
  temImagemFundo,
  fundoBloqueado,
  idSelecionado,
  emDispositivoMovel,
  aberto,
  catalogoAberto,
  aoVoltar,
  aoAbrirMenu,
  aoFecharMenu,
  aoAdicionar,
  aoAlternarCatalogo,
  aoGerarImagemIA,
  aoDesfazer,
  aoRefazer,
  aoSalvar,
  aoExportar,
  aoSelecionar,
  aoDuplicar,
  aoExcluir,
  aoAlternarBloqueio,
  aoAlternarBloqueioFundo,
  aoRemoverFundo,
}: PropriedadesMenuEditor) {
  const renderizarElemento = (elemento: CanvasElement) => (
    <div
      key={elemento.id}
      className={`editor-menu__elemento${idSelecionado === elemento.id ? ' editor-menu__elemento--selecionado' : ''}`}
      onClick={() => {
        aoSelecionar(elemento.id)
        if (emDispositivoMovel) aoFecharMenu()
      }}
    >
      <div className="editor-menu__miniatura" aria-hidden="true">🌿</div>
      <div className="editor-menu__nome-elemento">Elemento {elemento.id.slice(0, 4)}</div>
      <div className="editor-menu__acoes-elemento">
        {emDispositivoMovel ? (
          <button
            className="editor-menu__icone editor-menu__acao-editar"
            onClick={(evento) => {
              evento.stopPropagation()
              aoSelecionar(elemento.id)
              aoFecharMenu()
            }}
            title="Editar elemento"
            aria-label="Editar elemento"
          >
            <Pencil size={16} />
            <span>Editar</span>
          </button>
        ) : (
          <button className="editor-menu__icone" onClick={(evento) => { evento.stopPropagation(); aoDuplicar(elemento.id) }} title="Duplicar" aria-label="Duplicar elemento">
            <Copy size={14} />
          </button>
        )}
        {elemento.plantId && (
          <button
            className={`editor-menu__icone editor-menu__icone--bloqueio${elemento.locked ? ' editor-menu__icone--bloqueado' : ''}`}
            onClick={(evento) => { evento.stopPropagation(); aoAlternarBloqueio(elemento.id) }}
            title={elemento.locked ? 'Destravar imagem' : 'Travar imagem'}
            aria-label={elemento.locked ? 'Destravar imagem' : 'Travar imagem'}
            aria-pressed={elemento.locked}
          >
            {elemento.locked ? <Unlock size={16} /> : <Lock size={16} />}
            {emDispositivoMovel && <span>{elemento.locked ? 'Destravar' : 'Travar'}</span>}
          </button>
        )}
        <button
          className="editor-menu__icone editor-menu__icone--excluir"
          onClick={(evento) => { evento.stopPropagation(); aoExcluir(elemento.id) }}
          title="Excluir elemento"
          aria-label="Excluir elemento"
        >
          <Trash2 size={16} />
          {emDispositivoMovel && <span>Excluir</span>}
        </button>
        {elemento.plantId && !emDispositivoMovel && (
          <button
            className="editor-menu__icone editor-menu__icone--remover-fundo"
            onClick={(evento) => { evento.stopPropagation(); aoRemoverFundo() }}
            title="Remover fundo da imagem"
            aria-label="Remover fundo da imagem"
          >
            <Scissors size={16} />
          </button>
        )}
      </div>
    </div>
  )

  const renderizarControleFundo = () => temImagemFundo && (
    <div className="editor-menu__elemento editor-menu__fundo-projeto">
      <div className="editor-menu__miniatura" aria-hidden="true"><IconeImagem size={16} /></div>
      <div className="editor-menu__nome-elemento">Imagem de fundo</div>
      <div className="editor-menu__acoes-elemento">
        <button
          className={`editor-menu__icone editor-menu__icone--bloqueio${fundoBloqueado ? ' editor-menu__icone--bloqueado' : ''}`}
          onClick={aoAlternarBloqueioFundo}
          title={fundoBloqueado ? 'Destravar fundo' : 'Travar fundo'}
          aria-label={fundoBloqueado ? 'Destravar fundo' : 'Travar fundo'}
          aria-pressed={fundoBloqueado}
        >
          {fundoBloqueado ? <Unlock size={16} /> : <Lock size={16} />}
          {emDispositivoMovel && <span>{fundoBloqueado ? 'Destravar' : 'Travar'}</span>}
        </button>
      </div>
    </div>
  )

  return (
    <>
      <aside className={`editor-menu__barra${emDispositivoMovel ? ' editor-menu__barra--mobile' : ''}`}>
        {!emDispositivoMovel ? (
          <>
            <div className="editor-menu__cabecalho">
              <button className="editor-menu__icone" onClick={aoVoltar} aria-label="Voltar ao painel" title="Voltar ao painel">
                <ArrowLeft size={20} />
              </button>
              <span className="editor-menu__titulo-projeto">{nomeProjeto}</span>
            </div>
            <div className="editor-menu__acoes-principais">
           
              <button className="editor-menu__botao editor-menu__botao--primario" onClick={aoAdicionar}>
                <Plus size={16} /> Adicionar elemento
              </button>
              
              <button
                className={`editor-menu__icone${catalogoAberto ? ' editor-menu__icone--ativo' : ''}`}
                onClick={aoAlternarCatalogo}
                aria-label="Abrir catálogo de plantas"
                aria-pressed={catalogoAberto}
                title="Catálogo de plantas"
              >
                <IconeImagem size={16} />
              </button>
              <button
                className={`editor-menu__icone`}
                onClick={aoGerarImagemIA}
                aria-label="Gerar imagem com IA"
                title="Gerar imagem com IA"
              >
                <Zap size={16} />
              </button>
            </div>
            <div className="editor-menu__historico">
              <button className="editor-menu__botao editor-menu__botao--secundario" onClick={aoDesfazer}><Undo size={14} /> Desfazer</button>
              <button className="editor-menu__botao editor-menu__botao--secundario" onClick={aoRefazer}><Redo size={14} /> Refazer</button>
            </div>
            <div className="editor-menu__rotulo-elementos">
              <span>Elementos</span>
              <button className="editor-menu__botao editor-menu__botao--primario editor-menu__botao--salvar" onClick={aoSalvar}>Salvar</button>
            </div>
            <div className="editor-menu__lista">
              {renderizarControleFundo()}
              {elementos.map(renderizarElemento)}
              {elementos.length === 0 && <div className="editor-menu__vazio">Nenhum elemento adicionado</div>}
            </div>
            <button className="editor-menu__botao editor-menu__botao--secundario editor-menu__exportar" onClick={aoExportar}>
              <Download size={16} /> Exportar PNG
            </button>
          </>
        ) : (
          <div className="editor-menu__acoes-mobile">
            <button className="editor-menu__botao editor-menu__botao--primario editor-menu__abrir" onClick={aoAbrirMenu} title="Menu / Elementos" aria-label="Abrir menu e elementos">
              <Plus size={18} />
            </button>
            <button className="editor-menu__botao editor-menu__botao--secundario" onClick={aoGerarImagemIA} title="Gerar cenário com IA" aria-label="Gerar cenário com IA">
              <Zap size={16} />
              <span>Gerar cenário com IA</span>
            </button>
          </div>
        )}
      </aside>

      {emDispositivoMovel && aberto && (
        <>
          <div className="editor-menu__fundo" onClick={aoFecharMenu} />
          <aside className="editor-menu__gaveta">
            <div className="editor-menu__topo-gaveta">
              <button className="editor-menu__icone" onClick={aoFecharMenu} aria-label="Fechar menu">✕</button>
              <span>{nomeProjeto}</span>
            </div>
              
            <div className="editor-menu__conteudo-gaveta">
              <button className="editor-menu__botao editor-menu__botao--primario editor-menu__botao--largura-total" onClick={aoAdicionar}>
                <Plus size={16} /> Adicionar elemento
              </button>
              <button className="editor-menu__botao editor-menu__botao--secundario editor-menu__botao--largura-total" onClick={() => { aoFecharMenu(); aoAlternarCatalogo() }}>
                <IconeImagem size={16} /> Catálogo de plantas
              </button>
              <button className="editor-menu__botao editor-menu__botao--secundario editor-menu__botao--largura-total" onClick={() => { aoFecharMenu(); aoGerarImagemIA() }}>
                <Zap size={16} /> Gerar imagem com IA
              </button>
                <button className="editor-menu__botao editor-menu__botao--voltar" onClick={aoVoltar}>
                < Home size={16} /> voltar ao deshboard
              </button>
              <div className="editor-menu__historico editor-menu__historico--mobile">
                <button className="editor-menu__botao editor-menu__botao--secundario" onClick={aoDesfazer}><Undo size={14} /> Desfazer</button>
                <button className="editor-menu__botao editor-menu__botao--secundario" onClick={aoRefazer}><Redo size={14} /> Refazer</button>
              </div>
              <section className="editor-menu__elementos-mobile">
                <strong>Elementos ({elementos.length})</strong>
                {renderizarControleFundo()}
                {elementos.map(renderizarElemento)}
              </section>
              <div className="editor-menu__acoes-gaveta">
                <button className="editor-menu__botao editor-menu__botao--primario editor-menu__botao--largura-total" onClick={aoSalvar}>Salvar projeto</button>
                <button className="editor-menu__botao editor-menu__botao--secundario editor-menu__botao--largura-total" onClick={aoExportar}>
                  <Download size={16} /> Exportar PNG
                </button>
              </div>
            </div>
          </aside>
        </>
      )}
    </>
  )
}
