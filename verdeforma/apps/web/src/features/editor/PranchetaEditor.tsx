import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Group, Image, Layer, Rect, Stage, Text, Transformer } from 'react-konva'
import type { Group as GrupoKonva } from 'konva/lib/Group'
import type { Transformer as TransformerKonva } from 'konva/lib/shapes/Transformer'
import type { KonvaEventObject } from 'konva/lib/Node'
import type { BackgroundImageTransform, CanvasElement, Plant } from '@/types'
import './PranchetaEditor.css'
import { obterUrlImagemPlanta } from '@/lib/supabase'

export interface PranchetaEditorRef {
  exportar: (nomeArquivo: string) => void
  capturarImagem: () => {
    imagemBase64: string
    canvasWidth: number
    canvasHeight: number
  }
}

interface PropriedadesEditorCanvas {
  largura: number
  altura: number
  imagemFundo: string | null
  elementos: CanvasElement[]
  plantas: Plant[]
  imagensSemFundo: Record<string, string>
  idSelecionado: string | null
  emDispositivoMovel: boolean
  transformacaoImagemFundo: BackgroundImageTransform
  aoConfirmarElemento: (id: string, alteracoes: Partial<CanvasElement>) => void
  aoConfirmarImagemFundo: (alteracoes: Partial<BackgroundImageTransform>) => void
  aoSelecionarElemento: (id: string | null) => void
}

type InicioMovimento = {
  ponteiroX: number
  ponteiroY: number
  deslocamentoX: number
  deslocamentoY: number
}

export const PranchetaEditor = forwardRef<PranchetaEditorRef, PropriedadesEditorCanvas>(function PranchetaEditor({
  largura,
  altura,
  imagemFundo,
  elementos,
  plantas,
  imagensSemFundo,
  idSelecionado,
  emDispositivoMovel,
  transformacaoImagemFundo,
  aoConfirmarElemento,
  aoConfirmarImagemFundo,
  aoSelecionarElemento,
}, ref) {
  const referenciaEtapa = useRef<any>(null)
  const referenciaTransformador = useRef<TransformerKonva>(null)
  const referenciasGrupos = useRef(new Map<string, GrupoKonva>())
  const referenciaVisor = useRef<HTMLDivElement>(null)
  const cacheImagens = useRef<Record<string, HTMLImageElement>>({})
  const inicioMovimento = useRef<InicioMovimento | null>(null)
  const [revisaoImagens, atualizarImagens] = useState(0)
  const [tamanhoVisor, setTamanhoVisor] = useState({ largura: 0, altura: 0 })
  const [deslocamento, setDeslocamento] = useState({ x: 0, y: 0 })
  const [movendo, setMovendo] = useState(false)
  const [imagemFundoCarregada, setImagemFundoCarregada] = useState<HTMLImageElement | null>(null)
  // URLs assinadas das imagens de plantas, resolvidas de forma assíncrona
  const [urlsImagensPlantas, setUrlsImagensPlantas] = useState<Record<string, string | null>>({})
  const escala = tamanhoVisor.largura > 0 && tamanhoVisor.altura > 0
    ? Math.min(tamanhoVisor.largura / largura, tamanhoVisor.altura / altura) * 0.9
    : 1

  const redesenharEtapa = useCallback(() => {
    referenciaEtapa.current?.batchDraw()
  }, [])

  const obterImagem = useCallback((origem: string): HTMLImageElement | null => {
    let imagem = cacheImagens.current[origem]
    if (!imagem) {
      imagem = new window.Image()
      imagem.crossOrigin = 'anonymous'
      imagem.onload = () => {
        atualizarImagens((revisao) => revisao + 1)
        redesenharEtapa()
      }
      imagem.onerror = () => {
        const imagemSemCors = new window.Image()
        imagemSemCors.onload = () => {
          atualizarImagens((revisao) => revisao + 1)
          redesenharEtapa()
        }
        imagemSemCors.onerror = () => {
          atualizarImagens((revisao) => revisao + 1)
          console.error(`Erro ao carregar imagem do editor: ${origem}`)
        }
        cacheImagens.current[origem] = imagemSemCors
        imagemSemCors.src = origem
      }
      imagem.src = origem
      cacheImagens.current[origem] = imagem
    }
    return imagem.complete && imagem.naturalWidth > 0 ? imagem : null
  }, [redesenharEtapa])

  // Carrega imagem de fundo em effect para evitar acesso a ref durante render
  useEffect(() => {
    if (!imagemFundo) {
      // eslint-disable-next-line react/set-state-in-effect
      setImagemFundoCarregada(null)
      return
    }
    const img = obterImagem(imagemFundo)
    setImagemFundoCarregada(img)
  }, [imagemFundo, obterImagem, revisaoImagens])

  // Resolve URLs assinadas das plantas referenciadas pelos elementos
  useEffect(() => {
    let montado = true
    const carregarUrlsDasPlantas = async () => {
      const urls: Record<string, string | null> = {}
      for (const elemento of elementos) {
        if (!elemento.plantId) continue
        const planta = plantas.find((item) => item.id === elemento.plantId)
        const imagePath = planta?.image_path ?? null
        if (!imagePath || imagePath in urls) continue
        urls[imagePath] = await obterUrlImagemPlanta(imagePath)
      }
      // eslint-disable-next-line react/set-state-in-effect
      if (montado) setUrlsImagensPlantas(urls)
    }
    carregarUrlsDasPlantas()
    return () => {
      montado = false
    }
  }, [elementos, plantas])

  useImperativeHandle(ref, () => ({
    exportar: (nomeArquivo) => {
      const etapa = referenciaEtapa.current
      if (!etapa) return
      try {
        const link = document.createElement('a')
        link.download = `${nomeArquivo}.png`
        link.href = etapa.toDataURL({ pixelRatio: 2 })
        link.click()
      } catch (erro) {
        if (erro instanceof DOMException && erro.name === 'SecurityError') {
          window.alert('Não foi possível exportar: uma imagem usada na prancheta não permite acesso via CORS. Configure o servidor da imagem para permitir o acesso ou remova essa imagem.')
          return
        }
        throw erro
      }
    },
    capturarImagem: () => {
      const etapa = referenciaEtapa.current
      if (!etapa) throw new Error('A prancheta ainda não está pronta.')

      const transformador = referenciaTransformador.current
      const transformadorVisivel = transformador?.visible() ?? false
      transformador?.hide()

      try {
        const pixelRatio = Math.min(1, 511 / etapa.width(), 511 / etapa.height())
        const imagemDataUrl = etapa.toDataURL({
          pixelRatio,
          mimeType: 'image/png',
        })
        const separador = imagemDataUrl.indexOf(',')
        if (separador < 0) throw new Error('Não foi possível preparar a imagem de referência.')

        return {
          imagemBase64: imagemDataUrl.slice(separador + 1),
          canvasWidth: etapa.width(),
          canvasHeight: etapa.height(),
        }
      } catch (erro) {
        if (erro instanceof DOMException && erro.name === 'SecurityError') {
          throw new Error('Uma imagem do projeto bloqueou a leitura do canvas por CORS.')
        }
        throw erro
      } finally {
        if (transformador) transformador.visible(transformadorVisivel)
        etapa.batchDraw()
      }
    },
  }), [])

  useEffect(() => {
    const visor = referenciaVisor.current
    if (!visor) return
    const observador = new ResizeObserver(([entrada]) => {
      setTamanhoVisor({ largura: entrada.contentRect.width, altura: entrada.contentRect.height })
    })
    observador.observe(visor)
    return () => observador.disconnect()
  }, [])

  const iniciarMovimento = useCallback((
    alvo: KonvaEventObject<MouseEvent | TouchEvent>['target'],
    ponteiroX: number,
    ponteiroY: number,
  ) => {
    const etapa = alvo.getStage()
    const grupoFundo = alvo.findAncestor('.imagem-fundo-projeto', true)
    const dentroDoTransformador = alvo.getAncestors().some((ancestral) => ancestral.getClassName() === 'Transformer')
    if (dentroDoTransformador) return
    if (grupoFundo && transformacaoImagemFundo.locked) return
    if (!grupoFundo && alvo !== etapa && alvo.name() !== 'fundo-prancheta') return
    inicioMovimento.current = {
      ponteiroX,
      ponteiroY,
      deslocamentoX: deslocamento.x,
      deslocamentoY: deslocamento.y,
    }
    setMovendo(true)
  }, [deslocamento, transformacaoImagemFundo.locked])

  useEffect(() => {
    if (!movendo) return
    const limiteX = Math.max(0, (tamanhoVisor.largura - largura * escala) / 2)
    const limiteY = Math.max(0, (tamanhoVisor.altura - altura * escala) / 2)
    const moverPrancheta = (ponteiroX: number, ponteiroY: number) => {
      const inicio = inicioMovimento.current
      if (!inicio) return
      setDeslocamento({
        x: Math.max(-limiteX, Math.min(limiteX, inicio.deslocamentoX + ponteiroX - inicio.ponteiroX)),
        y: Math.max(-limiteY, Math.min(limiteY, inicio.deslocamentoY + ponteiroY - inicio.ponteiroY)),
      })
    }
    const aoMoverMouse = (evento: MouseEvent) => moverPrancheta(evento.clientX, evento.clientY)
    const aoMoverToque = (evento: TouchEvent) => {
      const toque = evento.touches[0]
      if (toque) {
        evento.preventDefault()
        moverPrancheta(toque.clientX, toque.clientY)
      }
    }
    const pararMovimento = () => {
      inicioMovimento.current = null
      setMovendo(false)
    }

    window.addEventListener('mousemove', aoMoverMouse)
    window.addEventListener('mouseup', pararMovimento)
    window.addEventListener('touchmove', aoMoverToque, { passive: false })
    window.addEventListener('touchend', pararMovimento)
    window.addEventListener('touchcancel', pararMovimento)
    return () => {
      window.removeEventListener('mousemove', aoMoverMouse)
      window.removeEventListener('mouseup', pararMovimento)
      window.removeEventListener('touchmove', aoMoverToque)
      window.removeEventListener('touchend', pararMovimento)
      window.removeEventListener('touchcancel', pararMovimento)
    }
  }, [altura, largura, movendo, escala, tamanhoVisor.altura, tamanhoVisor.largura])

  useEffect(() => {
    const limiteX = Math.max(0, (tamanhoVisor.largura - largura * escala) / 2)
    const limiteY = Math.max(0, (tamanhoVisor.altura - altura * escala) / 2)
    // eslint-disable-next-line react/set-state-in-effect
    setDeslocamento((atual) => ({
      x: Math.max(-limiteX, Math.min(limiteX, atual.x)),
      y: Math.max(-limiteY, Math.min(limiteY, atual.y)),
    }))
  }, [altura, largura, escala, tamanhoVisor.altura, tamanhoVisor.largura])

  useEffect(() => {
    const elemento = referenciaEtapa.current?.container() as HTMLDivElement | undefined
    if (elemento) elemento.style.cursor = movendo ? 'grabbing' : 'grab'
  }, [movendo])

  useEffect(() => {
    const imagemFundoSelecionada = idSelecionado === 'fundo-projeto'
    const elemento = elementos.find((item) => item.id === idSelecionado)
    const grupo = imagemFundoSelecionada
      ? (transformacaoImagemFundo.locked ? undefined : referenciasGrupos.current.get('fundo-projeto'))
      : elemento && !elemento.locked ? referenciasGrupos.current.get(elemento.id) : undefined
    referenciaTransformador.current?.nodes(grupo ? [grupo] : [])
    referenciaTransformador.current?.getLayer()?.batchDraw()
  }, [elementos, idSelecionado, imagemFundoCarregada, transformacaoImagemFundo.locked])

  const elementoSelecionado = elementos.find((item) => item.id === idSelecionado)
  const transformacaoBloqueada = idSelecionado === 'fundo-projeto'
    ? transformacaoImagemFundo.locked
    : Boolean(elementoSelecionado?.locked)

  return (
    <div ref={referenciaVisor} className={`editor-prancheta${movendo ? ' editor-prancheta--movendo' : ''}`}>
      <div
        className="editor-prancheta__quadro"
        style={{
          width: largura * escala,
          height: altura * escala,
          transform: `translate(${deslocamento.x}px, ${deslocamento.y}px)`,
        }}
      >
        <div className="editor-prancheta__escala" style={{ width: largura, height: altura, transform: `scale(${escala})` }}>
          <Stage
            ref={referenciaEtapa}
            width={largura}
            height={altura}
            onMouseDown={(evento) => iniciarMovimento(evento.target, evento.evt.clientX, evento.evt.clientY)}
            onTouchStart={(evento) => {
              const toque = evento.evt.touches[0]
              if (toque) iniciarMovimento(evento.target, toque.clientX, toque.clientY)
            }}
            onClick={(evento) => {
              if (evento.target === evento.target.getStage() || evento.target.name() === 'fundo-prancheta') {
                aoSelecionarElemento(null)
              }
            }}
            onTap={(evento) => {
              if (evento.target === evento.target.getStage() || evento.target.name() === 'fundo-prancheta') {
                aoSelecionarElemento(null)
              }
            }}
          >
            <Layer>
              {imagemFundo && <Rect name="fundo-prancheta" x={0} y={0} width={largura} height={altura} fill="#fff" />}
              {imagemFundoCarregada && (
                <Group
                  name="imagem-fundo-projeto"
                  ref={(grupo) => {
                    if (grupo) referenciasGrupos.current.set('fundo-projeto', grupo)
                    else referenciasGrupos.current.delete('fundo-projeto')
                  }}
                  x={transformacaoImagemFundo.x}
                  y={transformacaoImagemFundo.y}
                  rotation={transformacaoImagemFundo.rotation}
                  draggable={false}
                  onClick={() => { if (!transformacaoImagemFundo.locked) aoSelecionarElemento('fundo-projeto') }}
                  onTap={() => { if (!transformacaoImagemFundo.locked) aoSelecionarElemento('fundo-projeto') }}
                  onTransformEnd={(evento) => {
                    const no = evento.target
                    if (transformacaoImagemFundo.locked) {
                      no.setAttrs({
                        x: transformacaoImagemFundo.x,
                        y: transformacaoImagemFundo.y,
                        width: transformacaoImagemFundo.width,
                        height: transformacaoImagemFundo.height,
                        rotation: transformacaoImagemFundo.rotation,
                        scaleX: 1,
                        scaleY: 1,
                      })
                      return
                    }
                    const escalaX = no.scaleX()
                    const escalaY = no.scaleY()
                    no.scaleX(1)
                    no.scaleY(1)
                    aoConfirmarImagemFundo({
                      x: no.x(),
                      y: no.y(),
                      width: Math.max(20, transformacaoImagemFundo.width * escalaX),
                      height: Math.max(20, transformacaoImagemFundo.height * escalaY),
                      rotation: no.rotation(),
                    })
                  }}
                >
                  <Image
                    image={imagemFundoCarregada}
                    width={transformacaoImagemFundo.width}
                    height={transformacaoImagemFundo.height}
                    draggable={false}
                  />
                </Group>
              )}
            </Layer>
            <Layer>
              {/* eslint-disable-next-line react-hooks/ref-during-render */}
              {elementos.map((elemento) => {
                const planta = elemento.plantId ? plantas.find((item) => item.id === elemento.plantId) : undefined
                const imagemSemFundoBase64 = imagensSemFundo[elemento.id]
                const imagePath = planta?.image_path ?? null
                const urlImagemPlanta = imagePath ? (urlsImagensPlantas[imagePath] ?? null) : null
                const imagemPlanta = imagemSemFundoBase64 ? obterImagem(imagemSemFundoBase64) : (urlImagemPlanta ? obterImagem(urlImagemPlanta) : null)
                return (
                  <Group
                    key={elemento.id}
                    ref={(grupo) => {
                      if (grupo) referenciasGrupos.current.set(elemento.id, grupo)
                      else referenciasGrupos.current.delete(elemento.id)
                    }}
                    x={elemento.x}
                    y={elemento.y}
                    rotation={elemento.rotation}
                    draggable={!elemento.locked && idSelecionado === elemento.id}
                    onClick={() => { if (!elemento.locked) aoSelecionarElemento(elemento.id) }}
                    onTap={() => { if (!elemento.locked) aoSelecionarElemento(elemento.id) }}
                    onDragEnd={(evento) => {
                      const no = evento.target
                      aoConfirmarElemento(elemento.id, { x: no.x(), y: no.y() })
                      aoSelecionarElemento(elemento.id)
                    }}
                    onTransformEnd={(evento) => {
                      if (elemento.locked) return
                      const no = evento.target
                      const escalaX = no.scaleX()
                      const escalaY = no.scaleY()
                      no.scaleX(1)
                      no.scaleY(1)
                      aoConfirmarElemento(elemento.id, {
                        x: no.x(),
                        y: no.y(),
                        width: Math.max(20, elemento.width * escalaX),
                        height: Math.max(20, elemento.height * escalaY),
                        rotation: no.rotation(),
                      })
                    }}
                  >
                    {elemento.plantId ? (
                      imagemPlanta ? (
                        <Image
                          image={imagemPlanta}
                          x={4}
                          y={4}
                          width={elemento.width - 8}
                          height={elemento.height - 8}
                          draggable={false}
                        />
                      ) : (
                        <Text
                          text="•"
                          x={elemento.width / 2 - 6}
                          y={elemento.height / 2 - 10}
                          fontSize={18}
                          fill="#15803d"
                          align="center"
                          verticalAlign="middle"
                        />
                      )
                    ) : (
                      <Rect
                        width={elemento.width}
                        height={elemento.height}
                        fill="#dcfce7"
                        stroke="#4ade80"
                        strokeWidth={1}
                        cornerRadius={6}
                        opacity={idSelecionado === elemento.id ? 1 : 0.6}
                      />
                    )}
                  </Group>
                )
              })}
              <Transformer
                ref={referenciaTransformador}
                anchorSize={emDispositivoMovel ? Math.max(4, 8 / escala) : 10}
                padding={emDispositivoMovel ? 9 / escala : 0}
                resizeEnabled={!transformacaoBloqueada}
                rotateEnabled={!transformacaoBloqueada}
              />
            </Layer>
          </Stage>
        </div>
      </div>
    </div>
  )
})
