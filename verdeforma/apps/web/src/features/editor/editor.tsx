import { useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Stage, Layer, Rect, Text, Group, Transformer, Image } from 'react-konva'
import { useProjectsStore } from '@/store/projectsStore'
import { useEditorStore } from '@/store/editorStore'
import type { CanvasElement } from '@/types'
import { ArrowLeft, Plus, Trash2, Copy, Undo, Redo, Download, Image as ImageIcon } from 'lucide-react'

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
  } = useEditorStore()

  const project = projects.find((p) => p.id === projectId)
  const stageRef = useRef<any>(null)
  const imageCache = useRef<Record<string, HTMLImageElement>>({})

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
    <div style={{ display: 'flex', height: '100vh', background: '#f4f7f2' }}>
      <aside style={{ width: 270, padding: 20, borderRight: '1px solid #e5e4e7', display: 'flex', flexDirection: 'column', gap: 14, background: '#fff', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={() => navigate('/dashboard')} style={{ padding: 6, background: 'transparent', border: 'none', cursor: 'pointer', color: '#6b6375' }}><ArrowLeft width={20} height={20} /></button>
          <span style={{ fontSize: 18, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{project.name}</span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={handleAdd} style={{ flex: 1, padding: 9, background: '#aa3bff', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Plus width={16} height={16} /> Adicionar elemento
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, color: '#6b6375' }}>{canvasWidth} × {canvasHeight} px</span>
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
                  <Rect
                    width={el.width}
                    height={el.height}
                    fill="#dcfce7"
                    stroke="#4ade80"
                    strokeWidth={2}
                    cornerRadius={6}
                    opacity={selectedId === el.id ? 1 : 0.85}
                  />
                  <Text
                    text="•"
                    x={el.width / 2 - 6}
                    y={el.height / 2 - 10}
                    fontSize={18}
                    fill="#15803d"
                    align="center"
                    verticalAlign="middle"
                  />
                  {selectedId === el.id && <Transformer />}
                </Group>
              ))}
            </Layer>
          </Stage>
        </div>
      </main>
    </div>
  )
}
