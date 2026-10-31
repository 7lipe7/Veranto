import { useEffect, useRef, useCallback, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Stage, Layer, Rect, Text, Group, Transformer, Image } from 'react-konva'
import { useProjectsStore } from '@/store/projectsStore'
import { useEditorStore } from '@/store/editorStore'
import { useCatalogStore } from '@/store/catalogStore'
import type { CanvasElement, Plant } from '@/types'
import { CatalogPanel } from '@/features/catalog/CatalogPanel'
import { ArrowLeft, Plus, Trash2, Copy, Undo, Redo, Download, Image as ImageIcon, Image as ImageIcon2 } from 'lucide-react'

export function Editor() {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const { projects, saveDocument } = useProjectsStore()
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

  const getImage = useCallback((src: string) => {
    let img = imageCache.current[src]
    if (!img) {
      const NativeImage = window.Image as typeof HTMLImageElement
      img = new NativeImage()
      img.src = src
      imageCache.current[src] = img
    }
    return img
  }, [])

  useEffect(() => {
    if (project) {
      setProject(project as any)
      setCanvasSize({ w: project.canvasWidth ?? 1200, h: project.canvasHeight ?? 800 })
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

  if (!project) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: '#6b6375' }}>
        <ImageIcon width={40} height={40} opacity={0.4} />
        <p style={{ marginTop: 10 }}>Carregando projeto…</p>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#f4f7f2', position: 'relative' }}>
      <aside style={{ width: 270, padding: 20, borderRight: '1px solid #e5e4e7', display: 'flex', flexDirection: 'column', gap: 14, background: '#fff', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={() => navigate('/dashboard')} style={{ padding: 6, background: 'transparent', border: 'none', cursor: 'pointer', color: '#6b6375' }}><ArrowLeft width={20} height={20} /></button>
          <span style={{ fontSize: 18, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{project.name}</span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={handleAdd} style={{ flex: 1, padding: 9, background: '#aa3bff', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Plus width={16} height={16} /> Adicionar elemento
          </button>
          <button onClick={() => setShowCatalog(!showCatalog)} style={{ padding: 9, background: '#f4f3ec', border: '1px solid #e5e4e7', borderRadius: 8, cursor: 'pointer', color: showCatalog ? '#aa3bff' : '#6b6375', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ImageIcon2 width={16} height={16} />
          </button>
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
          <button onClick={undo} style={{ flex: 1, padding: 8, border: '1px solid #e5e4e7', background: '#fff', borderRadius: 6, cursor: 'pointer', fontSize: 13 }}><Undo width={14} height={14} /> Desfazer</button>
          <button onClick={redo} style={{ flex: 1, padding: 8, border: '1px solid #e5e4e7', background: '#fff', borderRadius: 6, cursor: 'pointer', fontSize: 13 }}><Redo width={14} height={14} /> Refazer</button>
        </div>
        <div style={{ borderTop: '1px solid #e5e4e7', paddingTop: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#6b6375', textTransform: 'uppercase', letterSpacing: '0.5px', flex: 1 }}>Elementos</div>
          <button
            onClick={() => {
              if (!project) return
              saveDocument(project.id, elements, canvasWidth, canvasHeight)
            }}
            style={{ padding: '6px 10px', background: '#2f6b3a', color: '#fff', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer', fontWeight: 600 }}
          >
            Salvar
          </button>
        </div>
        <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {elements.map((el) => (
            <div
              key={el.id}
              onClick={() => selectElement(el.id)}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 7, borderRadius: 6, background: selectedId === el.id ? '#f3e8ff' : '#fff', border: selectedId === el.id ? '1px solid #aa3bff' : '1px solid transparent', cursor: 'pointer' }}
            >
              <div style={{ width: 30, height: 30, background: '#e5e4e7', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#6b6375' }}>🌿</div>
              <div style={{ flex: 1, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Elemento {el.id.slice(0, 4)}</div>
              <button onClick={() => { duplicateElement(el.id) }} style={{ padding: 4, background: 'transparent', border: 'none', cursor: 'pointer', color: '#6b6375' }} title="Duplicar"><Copy width={14} height={14} /></button>
              <button onClick={() => { deleteElement(el.id) }} style={{ padding: 4, background: 'transparent', border: 'none', cursor: 'pointer', color: '#dc2626' }} title="Excluir"><Trash2 width={14} height={14} /></button>
            </div>
          ))}
          {elements.length === 0 && <div style={{ fontSize: 13, color: '#9ca3af', padding: 8 }}>Nenhum elemento adicionado</div>}
        </div>
        <button onClick={handleExport} style={{ marginTop: 10, padding: 10, background: '#e5e4e7', border: 'none', borderRadius: 8, fontSize: 13, cursor: 'pointer', fontWeight: 600, width: '100%' }}><Download width={16} height={16} /> Exportar PNG</button>
      </aside>

      <main style={{ flex: 1, position: 'relative', overflow: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#e5e4e7' }}>
        <header style={{ position: 'sticky', top: 0, zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 24px', background: 'rgba(255,255,255,0.9)', borderBottom: '1px solid #e5e4e7', backdropFilter: 'blur(4px)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#6b6375' }}>VerdeForma • Editor</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px', border: '1px solid #e5e4e7', borderRadius: 6, background: '#fff' }}>
              <span style={{ fontSize: 12, color: '#6b6375' }}>Largura</span>
              <input
                type="number"
                value={canvasSize.w}
                onChange={(e) => setCanvasSize({ ...canvasSize, w: parseInt(e.target.value) || 1200 })}
                style={{ width: 60, padding: '4px 6px', border: 'none', fontSize: 12, background: 'transparent', outline: 'none' }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px', border: '1px solid #e5e4e7', borderRadius: 6, background: '#fff' }}>
              <span style={{ fontSize: 12, color: '#6b6375' }}>Altura</span>
              <input
                type="number"
                value={canvasSize.h}
                onChange={(e) => setCanvasSize({ ...canvasSize, h: parseInt(e.target.value) || 800 })}
                style={{ width: 60, padding: '4px 6px', border: 'none', fontSize: 12, background: 'transparent', outline: 'none' }}
              />
            </div>
            <button
              onClick={() => {
                resizeCanvas(canvasSize.w, canvasSize.h)
              }}
              style={{ padding: '6px 12px', border: '1px solid #aa3bff', borderRadius: 6, background: '#fff', color: '#aa3bff', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
            >
              Aplicar
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, color: '#6b6375' }}>{canvasWidth} × {canvasHeight} px</span>
            </div>
          </div>
        </header>
        <div style={{ flex: 1, position: 'relative', minHeight: '100vh' }}>
          <Stage ref={stageRef} width={canvasWidth} height={canvasHeight}>
            <Layer>
              {backgroundImage && (
                <Rect x={0} y={0} width={canvasWidth} height={canvasHeight} fill="#fff" />
              )}
              {backgroundImage && (
                <Image
                  image={getImage(backgroundImage)}
                  x={0}
                  y={0}
                  width={canvasWidth}
                  height={canvasHeight}
                  draggable={false}
                />
              )}
            </Layer>
            <Layer>
              {elements.map((el) => (
                <Group
                  key={el.id}
                  x={el.x}
                  y={el.y}
                  rotation={el.rotation}
                  draggable={selectedId === el.id}
                  onDragEnd={(e) => {
                    const node = e.target
                    commitElement(el.id, { x: node.x(), y: node.y() })
                    selectElement(el.id)
                  }}
                >
                  {el.plantId ? (
                    <>
                      <Rect
                        width={el.width}
                        height={el.height}
                        fill="#fff"
                        stroke="#e5e4e7"
                        strokeWidth={1}
                        cornerRadius={8}
                        opacity={selectedId === el.id ? 1 : 0.9}
                      />
                      {el.plantId && catalogPlants.some((p) => p.id === el.plantId) && (
                        <Image
                          image={getImage(catalogPlants.find((p) => p.id === el.plantId)!.image_path!)}
                          x={4}
                          y={4}
                          width={el.width - 8}
                          height={el.height - 8}
                          draggable={false}
                        />
                      )}
                      {!el.plantId || !catalogPlants.some((p) => p.id === el.plantId) && (
                        <Text
                          text="•"
                          x={el.width / 2 - 6}
                          y={el.height / 2 - 10}
                          fontSize={18}
                          fill="#15803d"
                          align="center"
                          verticalAlign="middle"
                        />
                      )}
                    </>
                  ) : (
                    <Rect
                      width={el.width}
                      height={el.height}
                      fill="#dcfce7"
                      stroke="#4ade80"
                      strokeWidth={2}
                      cornerRadius={6}
                      opacity={selectedId === el.id ? 1 : 0.85}
                    />
                  )}
                  {selectedId === el.id && <Transformer />}
                </Group>
              ))}
            </Layer>
          </Stage>
        </div>
      </main>

      {showCatalog && (
        <aside
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            width: 320,
            background: '#fff',
            borderLeft: '1px solid #e5e4e7',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 30,
            boxShadow: '-2px 0 8px rgba(0,0,0,0.1)',
          }}
        >
          <div style={{ padding: 12, borderBottom: '1px solid #e5e4e7', display: 'flex', alignItems: 'center', gap: 8, background: '#f4f7f2' }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#08060d' }}>Catálogo</span>
            <button
              onClick={() => setShowCatalog(false)}
              style={{ marginLeft: 'auto', padding: 4, background: 'transparent', border: 'none', cursor: 'pointer', color: '#6b6375' }}
              title="Fechar"
            >
              ✕
            </button>
          </div>
          <CatalogPanel onAddPlant={handleAddPlant} />
        </aside>
      )}
    </div>
  )
}
