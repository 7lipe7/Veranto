import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Image as IconeImagem } from 'lucide-react'
import { useProjectsStore } from '@/store/projectsStore'
import { useEditorStore } from '@/store/editorStore'
import { useCatalogStore } from '@/store/catalogStore'
import { obterUrlFotoProjeto, obterUrlImagemPlanta } from '@/lib/supabase'
import type { CanvasElement, Plant } from '@/types'
import { getPhoto } from '@/lib/idb'
import { ControlesTela } from './ControlesTela'
import { PranchetaEditor, type PranchetaEditorRef } from './PranchetaEditor'
import { CatalogoEditor } from './CatalogoEditor'
import { CadastroPlanta } from '@/features/catalog/CadastroPlanta'
import { MenuEditor } from './MenuEditor'
import { GeradorImagemIA } from './GeradorImagemIA'
import './Editor.css'

export function Editor() {
  const { projectId: projetoId } = useParams<{ projectId: string }>()
  const navegar = useNavigate()
  const {
    projects: projetos,
    loading: carregandoProjetos,
    sync: sincronizacao,
    loadProjects: carregarProjetos,
    saveDocument: salvarDocumento,
  } = useProjectsStore()
  const {
    elements: elementos,
    selectedId: idSelecionado,
    canvasWidth: larguraCanvas,
    canvasHeight: alturaCanvas,
    backgroundImage: imagemFundo,
    backgroundImageTransform: transformacaoImagemFundo,
    imagensSemFundo,
    setBackground: definirImagemFundo,
    setProject: definirProjeto,
    addElement: adicionarElemento,
    commitElement: confirmarElemento,
    commitBackgroundImageTransform: confirmarTransformacaoImagemFundo,
    deleteElement: excluirElemento,
    duplicateElement: duplicarElemento,
    selectElement: selecionarElemento,
    undo: desfazer,
    redo: refazer,
    resizeCanvas: redimensionarCanvas,
    removerFundoDoElemento,
  } = useEditorStore()
  const { plants: plantas, loadPlants: carregarPlantas } = useCatalogStore()

  const projeto = projetos.find((item) => item.id === projetoId)
  const referenciaCanvas = useRef<PranchetaEditorRef>(null)
  const projetoIdRef = useRef<string | null>(null)
  const [catalogoAberto, setCatalogoAberto] = useState(false)
  const [menuAberto, setMenuAberto] = useState(false)
  const [cadastrandoPlanta, setCadastrandoPlanta] = useState(false)
  const [geradorIAAberto, setGeradorIAAberto] = useState(false)
  const [tamanhoCanvas, setTamanhoCanvas] = useState({ largura: larguraCanvas, altura: alturaCanvas })
  const [imagemFundoResolvida, setImagemFundoResolvida] = useState<string | null>(null)
  const emDispositivoMovel = window.innerWidth < 768

  useEffect(() => {
    if (!projeto) void carregarProjetos()
  }, [projetoId, projeto, carregarProjetos])

  useEffect(() => {
    if (elementos.some((elemento) => elemento.plantId) && plantas.length === 0) {
      void carregarPlantas()
    }
  }, [elementos, plantas.length, carregarPlantas])

  useEffect(() => {
    if (!projeto) return

    // Só reinicializa o editor se o projeto mudou de ID
    if (projetoIdRef.current === projeto.id) return
    projetoIdRef.current = projeto.id

    definirProjeto(projeto)
    setTamanhoCanvas({
      largura: projeto.canvasWidth ?? 1200,
      altura: projeto.canvasHeight ?? 800,
    })
  }, [projeto, definirProjeto])

  useEffect(() => {
    let cancelado = false
    let urlTemporaria: string | null = null
    // eslint-disable-next-line react/set-state-in-effect
    setImagemFundoResolvida(null)

    if (!imagemFundo) {
      return
    }

    const resolverImagemFundo = async () => {
      if (
        imagemFundo.startsWith('data:image/') ||
        imagemFundo.startsWith('blob:')
      ) {
        if (!cancelado) setImagemFundoResolvida(imagemFundo)
        return
      }

      if (imagemFundo.startsWith('local://photos/')) {
        const chaveFoto = imagemFundo.slice('local://photos/'.length)
        const foto = await getPhoto(chaveFoto)
        if (!foto) throw new Error('A imagem local do projeto não foi encontrada.')
        urlTemporaria = URL.createObjectURL(foto.blob)
        if (!cancelado) setImagemFundoResolvida(urlTemporaria)
        return
      }

      if (imagemFundo.startsWith('http://') || imagemFundo.startsWith('https://')) {
        const url = await obterUrlFotoProjeto(imagemFundo)
        if (!url) throw new Error('Não foi possível gerar uma URL para a foto do projeto.')
        if (!cancelado) setImagemFundoResolvida(url)
        return
      }

      const fotoLocal = projeto ? await getPhoto(projeto.id) : null
      if (fotoLocal) {
        urlTemporaria = URL.createObjectURL(fotoLocal.blob)
        if (!cancelado) setImagemFundoResolvida(urlTemporaria)
        return
      }

      const url = await obterUrlFotoProjeto(imagemFundo)
      if (!url) throw new Error('Não foi possível gerar uma URL para a foto do projeto.')
      if (!cancelado) setImagemFundoResolvida(url)
    }

    void resolverImagemFundo()
      .catch((erro: unknown) => {
        if (!cancelado) console.error('Erro ao carregar foto de fundo:', erro)
      })

    return () => {
      cancelado = true
      if (urlTemporaria) URL.revokeObjectURL(urlTemporaria)
    }
  }, [imagemFundo, projeto])

  const adicionarElementoVazio = useCallback(() => {
    const elemento: CanvasElement = {
      id: crypto.randomUUID(),
      plantId: null,
      x: larguraCanvas / 2 - 75,
      y: alturaCanvas / 2 - 75,
      width: 150,
      height: 150,
      rotation: 0,
      zIndex: elementos.length,
      locked: false,
    }
    adicionarElemento(elemento)
  }, [adicionarElemento, alturaCanvas, elementos.length, larguraCanvas])

  const adicionarPlanta = useCallback((planta: Plant) => {
    const elemento: CanvasElement = {
      id: crypto.randomUUID(),
      plantId: planta.id,
      x: larguraCanvas / 2 - 75,
      y: alturaCanvas / 2 - 75,
      width: 120,
      height: 120,
      rotation: 0,
      zIndex: elementos.length,
      locked: false,
    }
    adicionarElemento(elemento)
    setCatalogoAberto(false)
  }, [adicionarElemento, alturaCanvas, elementos.length, larguraCanvas])

  const alternarBloqueioElemento = useCallback((id: string) => {
    const elemento = elementos.find((item) => item.id === id)
    if (!elemento) return
    confirmarElemento(id, { locked: !elemento.locked })
    if (!elemento.locked && idSelecionado === id) selecionarElemento(null)
  }, [confirmarElemento, elementos, idSelecionado, selecionarElemento])

  const alternarBloqueioImagemFundo = useCallback(() => {
    const travada = !transformacaoImagemFundo.locked
    confirmarTransformacaoImagemFundo({ locked: travada })
    selecionarElemento(travada ? null : 'fundo-projeto')
  }, [confirmarTransformacaoImagemFundo, selecionarElemento, transformacaoImagemFundo.locked])

  const exportarImagem = useCallback(() => {
    if (projeto) referenciaCanvas.current?.exportar(projeto.name)
  }, [projeto])

  const aoRemoverFundo = useCallback(async () => {
    if (!idSelecionado) return

    const elemento = elementos.find((el) => el.id === idSelecionado)
    if (!elemento?.plantId) return

    const planta = plantas.find((p) => p.id === elemento.plantId)
    if (!planta?.image_path) return

    let imagemUrl: string | null = null
    if (planta.image_path.startsWith('http://') || planta.image_path.startsWith('https://')) {
      imagemUrl = planta.image_path
    } else {
      imagemUrl = await obterUrlImagemPlanta(planta.image_path)
    }

    try {
      const resposta = await fetch(imagemUrl!)
      const blob = await resposta.blob()
      const base64 = await new Promise<string>((resolve, reject) => {
        const leitor = new FileReader()
        leitor.onloadend = () => resolve(leitor.result as string)
        leitor.onerror = reject
        leitor.readAsDataURL(blob)
      })

      await removerFundoDoElemento(idSelecionado, base64)
    } catch (erro) {
      alert(`Erro ao remover fundo: ${erro instanceof Error ? erro.message : String(erro)}`)
    }
  }, [idSelecionado, elementos, plantas, removerFundoDoElemento])

  const aoGerarImagemIA = useCallback(() => setGeradorIAAberto(true), [])

  const obterImagemReferenciaIA = useCallback(
    () => referenciaCanvas.current?.capturarImagem() ?? null,
    [],
  )

  const aoAplicarImagemIA = useCallback((url: string) => {
    definirImagemFundo(url)
    setGeradorIAAberto(false)
  }, [definirImagemFundo])

  const aoSalvarProjeto = useCallback(async () => {
    if (!projeto) return

    try {
      const estadoAtual = useEditorStore.getState()
      await salvarDocumento(
        projeto.id,
        estadoAtual.elements,
        estadoAtual.canvasWidth,
        estadoAtual.canvasHeight,
        estadoAtual.backgroundImageTransform,
        estadoAtual.backgroundImage,
      )
      setMenuAberto(false)
    } catch (erro) {
      window.alert(
        `Erro ao salvar projeto: ${erro instanceof Error ? erro.message : String(erro)}`,
      )
    }
  }, [projeto, salvarDocumento])

  if (!projeto) {
    return (
      <div className="editor-carregamento">
        {carregandoProjetos ? (
          <>
            <IconeImagem size={40} opacity={0.4} />
            <p>Carregando projeto…</p>
          </>
        ) : (
          <>
            <p>{sincronizacao.error || 'Projeto não encontrado neste dispositivo.'}</p>
            <div className="editor-carregamento__acoes">
              <button onClick={() => void carregarProjetos()}>Tentar novamente</button>
              <button className="editor-carregamento__voltar" onClick={() => navegar('/dashboard')}>Voltar ao painel</button>
            </div>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="editor">
      <MenuEditor
        nomeProjeto={projeto.name}
        elementos={elementos}
        temImagemFundo={Boolean(imagemFundo)}
        fundoBloqueado={transformacaoImagemFundo.locked}
        idSelecionado={idSelecionado}
        emDispositivoMovel={emDispositivoMovel}
        aberto={menuAberto}
        catalogoAberto={catalogoAberto}
        aoVoltar={() => navegar('/dashboard')}
        aoAbrirMenu={() => setMenuAberto(true)}
        aoFecharMenu={() => setMenuAberto(false)}
        aoAdicionar={adicionarElementoVazio}
        aoAlternarCatalogo={() => setCatalogoAberto((aberto) => !aberto)}
        aoGerarImagemIA={aoGerarImagemIA}
        aoDesfazer={desfazer}
        aoRefazer={refazer}
        aoSalvar={() => void aoSalvarProjeto()}
        aoExportar={exportarImagem}
        aoSelecionar={selecionarElemento}
        aoDuplicar={duplicarElemento}
        aoExcluir={excluirElemento}
        aoAlternarBloqueio={alternarBloqueioElemento}
        aoAlternarBloqueioFundo={alternarBloqueioImagemFundo}
        aoRemoverFundo={aoRemoverFundo}
      />
      <main className="editor__principal">
        {!emDispositivoMovel && (
          <ControlesTela
            largura={tamanhoCanvas.largura}
            altura={tamanhoCanvas.altura}
            larguraAtual={larguraCanvas}
            alturaAtual={alturaCanvas}
            aoAlterarLargura={(largura) => setTamanhoCanvas((tamanho) => ({ ...tamanho, largura }))}
            aoAlterarAltura={(altura) => setTamanhoCanvas((tamanho) => ({ ...tamanho, altura }))}
            aoAplicar={() => redimensionarCanvas(tamanhoCanvas.largura, tamanhoCanvas.altura)}
          />
        )}
        <PranchetaEditor
          ref={referenciaCanvas}
          largura={larguraCanvas}
          altura={alturaCanvas}
          imagemFundo={imagemFundoResolvida}
          elementos={elementos}
          plantas={plantas}
          imagensSemFundo={imagensSemFundo}
          idSelecionado={idSelecionado}
          emDispositivoMovel={emDispositivoMovel}
          transformacaoImagemFundo={transformacaoImagemFundo}
          aoConfirmarElemento={confirmarElemento}
          aoConfirmarImagemFundo={(patch) => confirmarTransformacaoImagemFundo(patch)}
          aoSelecionarElemento={selecionarElemento}
        />
      </main>
      <CatalogoEditor
        emDispositivoMovel={emDispositivoMovel}
        aberto={catalogoAberto}
        aoFechar={() => setCatalogoAberto(false)}
        aoAdicionarPlanta={adicionarPlanta}
        aoCadastrarPlanta={() => setCadastrandoPlanta(true)}
      />
      <GeradorImagemIA
        aberto={geradorIAAberto}
        aoFechar={() => setGeradorIAAberto(false)}
        aoAplicarImagem={aoAplicarImagemIA}
        obterImagemReferencia={obterImagemReferenciaIA}
      />
      {cadastrandoPlanta && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100, backdropFilter: 'blur(4px)' }} onClick={() => setCadastrandoPlanta(false)}>
          <div style={{ position: 'fixed', top: 0, left: '50%', transform: 'translateX(-50%)', width: 'min(560px, 95vw)', height: '100dvh', maxHeight: '100dvh', background: '#fff', borderRadius: 0, padding: 0, zIndex: 101, boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, padding: '20px 24px', borderBottom: '1px solid #e5e4e7', background: '#f4f7f2', flexShrink: 0 }}>
              <span style={{ fontWeight: 600, fontSize: 16 }}>Nova planta</span>
              <button onClick={() => setCadastrandoPlanta(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#6b6375' }} aria-label="Fechar">✕</button>
            </div>
            <div style={{ overflowY: 'auto', flex: 1, padding: 24 }}>
              <CadastroPlanta aoConcluir={() => {
                setCadastrandoPlanta(false)
                void carregarPlantas()
              }} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
