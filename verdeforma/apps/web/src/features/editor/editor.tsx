import { useEffect, useRef, useCallback, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Stage, Layer, Rect, Text, Group, Transformer, Image } from 'react-konva'
import { useProjectsStore } from '@/store/projectsStore'
import { useEditorStore } from '@/store/editorStore'
import { useCatalogStore } from '@/store/catalogStore'
import type { CanvasElement, Plant } from '@/types'
import { CatalogPanel } from '@/features/catalog/CatalogPanel'
import { ArrowLeft, Plus, Trash2, Copy, Undo, Redo, Download, Image as ImageIcon } from 'lucide-react'
import { getPhoto } from '@/lib/idb'

export function Editor() {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const { projects, loading: projectsLoading, sync, loadProjects, saveDocument } = useProjectsStore()
  const {
    elements,
    selectedId,
    canvasWidth,
    canvasHeight,
    backgroundImage,
    setProject,
    addElement,
    commitElement,
    deleteElement,
    duplicateElement,
    selectElement,
    undo,
    redo,
    resizeCanvas,
  } = useEditorStore()

  const project = projects.find((p) => p.id === projectId)
  const stageRef = useRef<any>(null)
  const imageCache = useRef<Record<string, HTMLImageElement>>({})
  const { plants: catalogPlants } = useCatalogStore()
  const [showCatalog, setShowCatalog] = useState(false)
  const [canvasSize, setCanvasSize] = useState({ w: canvasWidth, h: canvasHeight })
  const [bgImageUrl, setBgImageUrl] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [viewportSize, setViewportSize] = useState({ width: 0, height: 0 })
  const canvasViewportRef = useRef<HTMLDivElement>(null)
  const bgUrlRef = useRef<string | null>(null)

  useEffect(() => {
    if (!project) void loadProjects()
  }, [project, loadProjects])

  const handleImageLoad = useCallback(() => {
    stageRef.current?.batchDraw()
  }, [])

  const getImage = useCallback((src: string) => {
    let img = imageCache.current[src]
    if (!img) {
      img = new window.Image()
      img.onload = handleImageLoad
      img.onerror = () => console.error(`Erro ao carregar imagem do editor: ${src}`)
      img.src = src
      imageCache.current[src] = img
    }
    return img
  }, [handleImageLoad])

  useEffect(() => {
    const viewport = canvasViewportRef.current
    if (!viewport) return

    const observer = new ResizeObserver(([entry]) => {
      setViewportSize({ width: entry.contentRect.width, height: entry.contentRect.height })
    })
    observer.observe(viewport)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!project) return

    setProject(project as any)
    setCanvasSize({ w: project.canvasWidth ?? 1200, h: project.canvasHeight ?? 800 })

    if (project.originalImagePath?.startsWith('local://photos/')) {
      ;(async () => {
        try {
          const photo = await getPhoto(project.id)
          if (photo) {
            if (bgUrlRef.current) {
              URL.revokeObjectURL(bgUrlRef.current)
            }
            const objectUrl = URL.createObjectURL(photo.blob)
            bgUrlRef.current = objectUrl
            setBgImageUrl(objectUrl)
          }
        } catch (err) {
          console.error('Erro ao carregar foto de fundo:', err)
        }
      })()
    } else {
      setBgImageUrl(project.originalImagePath ?? null)
    }

    return () => {
      if (bgUrlRef.current) {
        URL.revokeObjectURL(bgUrlRef.current)
        bgUrlRef.current = null
      }
      setBgImageUrl(null)
    }
  }, [project, projectId, setProject])

  const handleAdd = () => {
    const el: CanvasElement = {
      id: crypto.randomUUID(),
      plantId: null,
      x: canvasWidth / 2 - 75,
      y: canvasHeight / 2 - 75,
      width: 150,
      height: 150,
      rotation: 0,
      zIndex: elements.length,
      locked: false,
    }
    addElement(el)
  }

  const handleAddPlant = (plant: Plant) => {
    const el: CanvasElement = {
      id: crypto.randomUUID(),
      plantId: plant.id,
      x: canvasWidth / 2 - 75,
      y: canvasHeight / 2 - 75,
      width: 120,
      height: 120,
      rotation: 0,
      zIndex: elements.length,
      locked: false,
    }
    addElement(el)
    setShowCatalog(false)
  }

  const handleExport = () => {
    const stage = stageRef.current
    if (!stage) return
    const dataUrl = stage.toDataURL({ pixelRatio: 2 })
    const link = document.createElement('a')
    link.download = `${project?.name ?? 'projeto'}.png`
    link.href = dataUrl
    link.click()
  }

  const renderElementItem = (el: CanvasElement) => (
    <div
      key={el.id}
      onClick={() => {
        selectElement(el.id)
        if (isMobile) setSidebarOpen(false)
      }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: isMobile ? 8 : 7,
        borderRadius: 6,
        background: selectedId === el.id ? '#f3e8ff' : '#fff',
        border: selectedId === el.id ? '1px solid #aa3bff' : '1px solid transparent',
        cursor: 'pointer',
        ...(isMobile ? { marginBottom: 6 } : {}),
      }}
    >
      <div style={{ width: 30, height: 30, background: '#e5e4e7', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#6b6375' }}>🌿</div>
      <div style={{ flex: 1, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Elemento {el.id.slice(0, 4)}</div>
      <button onClick={(e) => { e.stopPropagation(); duplicateElement(el.id) }} style={{ padding: 4, background: 'transparent', border: 'none', cursor: 'pointer', color: '#6b6375' }} title="Duplicar"><Copy width={14} height={14} /></button>
      <button onClick={(e) => { e.stopPropagation(); deleteElement(el.id) }} style={{ padding: 4, background: 'transparent', border: 'none', cursor: 'pointer', color: '#dc2626' }} title="Excluir"><Trash2 width={14} height={14} /></button>
    </div>
  )

  if (!project) {
    return (
      <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24, textAlign: 'center', color: '#374151', background: '#f4f7f2', colorScheme: 'light' }}>
        {projectsLoading ? (
          <>
            <ImageIcon width={40} height={40} opacity={0.4} />
            <p>Carregando projeto…</p>
          </>
        ) : (
          <>
            <p>{sync.error || 'Projeto não encontrado neste dispositivo.'}</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => void loadProjects()} style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 8, background: '#fff', color: '#374151', fontWeight: 600, cursor: 'pointer' }}>
                Tentar novamente
              </button>
              <button onClick={() => navigate('/dashboard')} style={{ padding: '8px 12px', border: '1px solid #7c22c4', borderRadius: 8, background: '#7c22c4', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>
                Voltar ao painel
              </button>
            </div>
          </>
        )}
      </div>
    )
  }

  const isMobile = window.innerWidth < 768
  const canvasScale = viewportSize.width > 0 && viewportSize.height > 0
    ? Math.min(viewportSize.width / canvasWidth, viewportSize.height / canvasHeight)
    : 1
  const primaryButtonStyle = { background: '#7c22c4', color: '#fff', border: '1px solid #7c22c4', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }
  const secondaryButtonStyle = { border: '1px solid #d1d5db', background: '#fff', color: '#374151', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }
  const iconButtonStyle = { padding: 6, background: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: 6, cursor: 'pointer', color: '#374151', display: 'flex', alignItems: 'center', justifyContent: 'center' }

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100dvh', boxSizing: 'border-box', background: '#f4f7f2', color: '#111827', colorScheme: 'light', position: 'relative', overflow: 'hidden' }}>
      <aside style={{
        width: isMobile ? 52 : 270,
        padding: isMobile ? 6 : 20,
        boxSizing: 'border-box',
        borderRight: isMobile ? 'none' : '1px solid #e5e4e7',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        background: '#fff',
        flexShrink: 0,
        transition: 'width 0.3s ease, padding 0.3s ease',
        overflow: 'hidden',
        zIndex: 20,
      }}>
        {!isMobile && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button onClick={() => navigate('/dashboard')} aria-label="Voltar ao painel" title="Voltar ao painel" style={iconButtonStyle}>
                <ArrowLeft width={20} height={20} />
              </button>
              <span style={{ fontSize: 18, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{project.name}</span>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={handleAdd} style={{ ...primaryButtonStyle, flex: 1, padding: 9, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <Plus width={16} height={16} /> Adicionar elemento
              </button>
              <button onClick={() => setShowCatalog(!showCatalog)} aria-label="Abrir catálogo de plantas" aria-pressed={showCatalog} title="Catálogo de plantas" style={{ ...iconButtonStyle, padding: 9, color: showCatalog ? '#7c22c4' : '#374151', background: showCatalog ? '#f3e8ff' : '#f3f4f6', borderColor: showCatalog ? '#7c22c4' : '#d1d5db' }}>
                <ImageIcon width={16} height={16} />
              </button>
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
              <button onClick={undo} style={{ ...secondaryButtonStyle, flex: 1, padding: 8, fontSize: 13 }}>
                <Undo width={14} height={14} /> Desfazer
              </button>
              <button onClick={redo} style={{ ...secondaryButtonStyle, flex: 1, padding: 8, fontSize: 13 }}>
                <Redo width={14} height={14} /> Refazer
              </button>
            </div>
            <div style={{ borderTop: '1px solid #e5e4e7', paddingTop: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#6b6375', textTransform: 'uppercase', letterSpacing: '0.5px', flex: 1 }}>Elementos</div>
              <button onClick={() => saveDocument(project.id, elements, canvasWidth, canvasHeight)} style={{ ...primaryButtonStyle, padding: '6px 10px', borderRadius: 6, fontSize: 13 }}>Salvar</button>
            </div>
            <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {elements.map(renderElementItem)}
              {elements.length === 0 && <div style={{ fontSize: 13, color: '#9ca3af', padding: 8 }}>Nenhum elemento adicionado</div>}
            </div>
            <button onClick={handleExport} style={{ ...secondaryButtonStyle, marginTop: 10, padding: 10, borderRadius: 8, fontSize: 13, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <Download width={16} height={16} /> Exportar PNG
            </button>
          </>
        )}
        {isMobile && (
          <button onClick={() => setSidebarOpen(true)} title="Menu / Elementos" aria-label="Abrir menu e elementos" style={{ ...primaryButtonStyle, width: '100%', padding: 8, fontSize: 14, marginTop: 'auto' }}>
            <Plus width={18} height={18} />
          </button>
        )}
      </aside>

      {isMobile && sidebarOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 40, backdropFilter: 'blur(4px)' }} onClick={() => setSidebarOpen(false)} />
      )}

      {isMobile && sidebarOpen && (
        <aside style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: '75vw',
          maxWidth: 350,
          background: '#fff',
          zIndex: 50,
          boxShadow: '-2px 0 8px rgba(0,0,0,0.1)',
          display: 'flex',
          flexDirection: 'column',
          animation: 'slideIn 0.3s ease',
        }}>
          <div style={{ padding: 12, borderBottom: '1px solid #e5e4e7', display: 'flex', alignItems: 'center', gap: 8, background: '#f4f7f2' }}>
            <button onClick={() => setSidebarOpen(false)} aria-label="Fechar menu" style={iconButtonStyle}>✕</button>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#08060d' }}>{project.name}</span>
          </div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto', flex: 1 }}>
            <button onClick={handleAdd} style={{ ...primaryButtonStyle, padding: 10, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Plus width={16} height={16} /> Adicionar elemento
            </button>
            <button onClick={() => { setSidebarOpen(false); setShowCatalog(true) }} style={{ ...secondaryButtonStyle, padding: 10, borderRadius: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <ImageIcon width={16} height={16} /> Catálogo de plantas
            </button>
            <div style={{ borderTop: '1px solid #e5e4e7', paddingTop: 10 }}>
              <button onClick={undo} style={{ ...secondaryButtonStyle, width: '100%', padding: 10, borderRadius: 8, fontSize: 13, textAlign: 'left' }}>
                <Undo width={14} height={14} /> Desfazer
              </button>
              <button onClick={redo} style={{ ...secondaryButtonStyle, width: '100%', padding: 10, borderRadius: 8, fontSize: 13, textAlign: 'left' }}>
                <Redo width={14} height={14} /> Refazer
              </button>
            </div>
            <div style={{ paddingTop: 16 }}>
              <strong style={{ display: 'block', fontSize: 13, color: '#6b6375', marginBottom: 8 }}>Elementos ({elements.length})</strong>
              {elements.map(renderElementItem)}
            </div>
            <div style={{ paddingTop: 16, borderTop: '1px solid #e5e4e7' }}>
              <button onClick={() => { saveDocument(project.id, elements, canvasWidth, canvasHeight); setSidebarOpen(false) }} style={{ ...primaryButtonStyle, width: '100%', padding: 12, fontSize: 14 }}>Salvar projeto</button>
              <button onClick={handleExport} style={{ ...secondaryButtonStyle, width: '100%', padding: 10, marginTop: 8, borderRadius: 8, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <Download width={16} height={16} /> Exportar PNG
              </button>
            </div>
          </div>
        </aside>
      )}

      <main style={{ flex: 1, minWidth: 0, minHeight: 0, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', background: '#e5e4e7' }}>
        {!isMobile && (
          <header style={{ position: 'sticky', top: 0, zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 24px', background: 'rgba(255,255,255,0.9)', borderBottom: '1px solid #e5e4e7', backdropFilter: 'blur(4px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#6b6375' }}>VerdeForma • Editor</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px', border: '1px solid #e5e4e7', borderRadius: 6, background: '#fff' }}>
                <span style={{ fontSize: 12, color: '#6b6375' }}>Largura</span>
                <input type="number" value={canvasSize.w} onChange={(e) => setCanvasSize({ ...canvasSize, w: parseInt(e.target.value) || 1200 })} style={{ width: 60, padding: '4px 6px', border: 'none', fontSize: 12, background: 'transparent', outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px', border: '1px solid #e5e4e7', borderRadius: 6, background: '#fff' }}>
                <span style={{ fontSize: 12, color: '#6b6375' }}>Altura</span>
                <input type="number" value={canvasSize.h} onChange={(e) => setCanvasSize({ ...canvasSize, h: parseInt(e.target.value) || 800 })} style={{ width: 60, padding: '4px 6px', border: 'none', fontSize: 12, background: 'transparent', outline: 'none' }} />
              </div>
              <button onClick={() => resizeCanvas(canvasSize.w, canvasSize.h)} style={{ ...primaryButtonStyle, padding: '6px 12px', borderRadius: 6, fontSize: 12 }}>Aplicar</button>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 12, color: '#6b6375' }}>{canvasWidth} × {canvasHeight} px</span>
              </div>
            </div>
          </header>
        )}
        <div ref={canvasViewportRef} style={{ flex: 1, minWidth: 0, minHeight: 0, position: 'relative', overflow: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: canvasWidth * canvasScale, height: canvasHeight * canvasScale, position: 'relative', flex: '0 0 auto' }}>
            <div style={{ width: canvasWidth, height: canvasHeight, position: 'absolute', top: 0, left: 0, transform: `scale(${canvasScale})`, transformOrigin: 'top left' }}>
          <Stage ref={stageRef} width={canvasWidth} height={canvasHeight} draggable>
            <Layer>
              {bgImageUrl || backgroundImage ? <Rect x={0} y={0} width={canvasWidth} height={canvasHeight} fill="#fff" /> : null}
              {bgImageUrl || backgroundImage ? (
                <Image image={getImage((bgImageUrl || backgroundImage)!)} x={0} y={0} width={canvasWidth} height={canvasHeight} draggable={false} />
              ) : null}
            </Layer>
            <Layer>
              {elements.map((el) => {
                const plant = el.plantId ? catalogPlants.find((item) => item.id === el.plantId) : undefined
                return (
                <Group key={el.id} x={el.x} y={el.y} rotation={el.rotation} draggable={selectedId === el.id} onDragEnd={(e) => { const node = e.target; commitElement(el.id, { x: node.x(), y: node.y() }); selectElement(el.id) }}>
                  {el.plantId ? (
                    <>
                      <Rect width={el.width} height={el.height} fill="#fff" stroke="#e5e4e7" strokeWidth={1} cornerRadius={8} opacity={selectedId === el.id ? 1 : 0.9} />
                      {plant?.image_path ? (
                        <Image image={getImage(plant.image_path)} x={4} y={4} width={el.width - 8} height={el.height - 8} draggable={false} />
                      ) : (
                        <Text text="•" x={el.width / 2 - 6} y={el.height / 2 - 10} fontSize={18} fill="#15803d" align="center" verticalAlign="middle" />
                      )}
                    </>
                  ) : (
                    <Rect width={el.width} height={el.height} fill="#dcfce7" stroke="#4ade80" strokeWidth={2} cornerRadius={6} opacity={selectedId === el.id ? 1 : 0.85} />
                  )}
                  {selectedId === el.id && <Transformer />}
                </Group>
                )
              })}
            </Layer>
          </Stage>
            </div>
          </div>
        </div>
      </main>

      {!isMobile && showCatalog && (
        <aside style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: 320, background: '#fff', borderLeft: '1px solid #e5e4e7', display: 'flex', flexDirection: 'column', zIndex: 30, boxShadow: '-2px 0 8px rgba(0,0,0,0.1)' }}>
          <div style={{ padding: 12, borderBottom: '1px solid #e5e4e7', display: 'flex', alignItems: 'center', gap: 8, background: '#f4f7f2' }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#08060d' }}>Catálogo</span>
            <button onClick={() => setShowCatalog(false)} aria-label="Fechar catálogo" title="Fechar" style={{ ...iconButtonStyle, marginLeft: 'auto' }}>✕</button>
          </div>
          <CatalogPanel onAddPlant={handleAddPlant} />
        </aside>
      )}

      {isMobile && showCatalog && (
        <aside style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: '#fff', zIndex: 60, display: 'flex', flexDirection: 'column', animation: 'slideIn 0.3s ease' }}>
          <div style={{ padding: 12, borderBottom: '1px solid #e5e4e7', display: 'flex', alignItems: 'center', gap: 8, background: '#f4f7f2' }}>
            <button onClick={() => setShowCatalog(false)} aria-label="Fechar catálogo" style={iconButtonStyle}>✕</button>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#08060d' }}>Catálogo de plantas</span>
          </div>
          <CatalogPanel onAddPlant={handleAddPlant} />
        </aside>
      )}
    </div>
  )
}
