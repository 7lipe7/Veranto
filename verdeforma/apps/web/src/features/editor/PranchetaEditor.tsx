import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Group, Image, Layer, Rect, Stage, Text, Transformer } from 'react-konva'
import type { KonvaEventObject } from 'konva/lib/Node'
import type { CanvasElement, Plant } from '@/types'
import './PranchetaEditor.css'
import { obterUrlImagemPlanta } from '@/lib/supabase'

export interface PranchetaEditorRef {
  exportar: (nomeArquivo: string) => void
}

interface PropriedadesEditorCanvas {
  largura: number
  altura: number
  imagemFundo: string | null
  elementos: CanvasElement[]
  plantas: Plant[]
  idSelecionado: string | null
  aoConfirmarElemento: (id: string, alteracoes: Partial<CanvasElement>) => void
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
  idSelecionado,
  aoConfirmarElemento,
  aoSelecionarElemento,
}, ref) {
  const referenciaEtapa = useRef<any>(null)
  const referenciaVisor = useRef<HTMLDivElement>(null)
  const cacheImagens = useRef<Record<string, HTMLImageElement>>({})
  const inicioMovimento = useRef<InicioMovimento | null>(null)
  const [, atualizarImagens] = useState(0)
  const [tamanhoVisor, setTamanhoVisor] = useState({ largura: 0, altura: 0 })
  const [deslocamento, setDeslocamento] = useState({ x: 0, y: 0 })
  const [movendo, setMovendo] = useState(false)
  const escala = tamanhoVisor.largura > 0 && tamanhoVisor.altura > 0
    ? Math.min(tamanhoVisor.largura / largura, tamanhoVisor.altura / altura) * 0.9
    : 1

  const redesenharEtapa = useCallback(() => {
    referenciaEtapa.current?.batchDraw()
  }, [])

  const obterImagem = useCallback((origem: string): HTMLImageElement | null => {
    if (origem.startsWith('local://photos/')) return null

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

  const imagemFundoCarregada = imagemFundo ? obterImagem(imagemFundo) : null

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
    if (alvo !== etapa && alvo.name() !== 'fundo-prancheta') return
    inicioMovimento.current = {
      ponteiroX,
      ponteiroY,
      deslocamentoX: deslocamento.x,
      deslocamentoY: deslocamento.y,
    }
    setMovendo(true)
  }, [deslocamento])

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
    setDeslocamento((atual) => ({
      x: Math.max(-limiteX, Math.min(limiteX, atual.x)),
      y: Math.max(-limiteY, Math.min(limiteY, atual.y)),
    }))
  }, [altura, largura, escala, tamanhoVisor.altura, tamanhoVisor.largura])

  useEffect(() => {
    const elemento = referenciaEtapa.current?.container() as HTMLDivElement | undefined
    if (elemento) elemento.style.cursor = movendo ? 'grabbing' : 'grab'
  }, [movendo])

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
          >
            <Layer>
              {imagemFundo && <Rect name="fundo-prancheta" x={0} y={0} width={largura} height={altura} fill="#fff" />}
              {imagemFundoCarregada && (
                <Image name="fundo-prancheta" image={imagemFundoCarregada} x={0} y={0} width={largura} height={altura} draggable={false} />
              )}
            </Layer>
            <Layer>
              {elementos.map((elemento) => {
                const planta = elemento.plantId ? plantas.find((item) => item.id === elemento.plantId) : undefined
                const urlImagemPlanta = obterUrlImagemPlanta(planta?.image_path ?? null)
                const imagemPlanta = urlImagemPlanta ? obterImagem(urlImagemPlanta) : null
                return (
                  <Group
                    key={elemento.id}
                    x={elemento.x}
                    y={elemento.y}
                    rotation={elemento.rotation}
                    draggable={idSelecionado === elemento.id}
                    onDragEnd={(evento) => {
                      const no = evento.target
                      aoConfirmarElemento(elemento.id, { x: no.x(), y: no.y() })
                      aoSelecionarElemento(elemento.id)
                    }}
                  >
                    {elemento.plantId ? (
                      <>
                        <Rect width={elemento.width} height={elemento.height} fill="#fff" stroke="#e5e4e7" strokeWidth={1} cornerRadius={8} opacity={idSelecionado === elemento.id ? 1 : 0.9} />
                        {imagemPlanta ? (
                          <Image image={imagemPlanta} x={4} y={4} width={elemento.width - 8} height={elemento.height - 8} draggable={false} />
                        ) : (
                          <Text text="•" x={elemento.width / 2 - 6} y={elemento.height / 2 - 10} fontSize={18} fill="#15803d" align="center" verticalAlign="middle" />
                        )}
                      </>
                    ) : (
                      <Rect width={elemento.width} height={elemento.height} fill="#dcfce7" stroke="#4ade80" strokeWidth={2} cornerRadius={6} opacity={idSelecionado === elemento.id ? 1 : 0.85} />
                    )}
                    {idSelecionado === elemento.id && <Transformer />}
                  </Group>
                )
              })}
            </Layer>
          </Stage>
        </div>
      </div>
    </div>
  )
})
