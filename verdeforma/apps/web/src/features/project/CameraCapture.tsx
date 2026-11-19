import { useState } from 'react'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'

export function CameraCapture({
  onImageSelected,
  accept = 'image/*',
}: {
  onImageSelected: (file: File) => void
  accept?: string
}) {
  const [capturing, setCapturing] = useState(false)

  const isNative = typeof window !== 'undefined' && !!(window as any).Capacitor

  const capturarDaCameraNativa = async () => {
    setCapturing(true)
    try {
      const imagem = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera,
      })

      // Converter URI para File
      const resposta = await fetch(imagem.webPath!)
      const blob = await resposta.blob()
      const arquivo = new File([blob], 'foto.jpg', { type: 'image/jpeg' })
      onImageSelected(arquivo)
    } catch (erro: any) {
      // Usuário cancelou ou erro de permissão - silencioso
      if (erro?.code !== 4) {
        console.error('Erro ao capturar foto:', erro)
      }
    } finally {
      setCapturing(false)
    }
  }

  const selecionarDaGaleria = (e: React.ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0]
    if (arquivo) onImageSelected(arquivo)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
      {isNative && !capturing && (
        <button
          type="button"
          onClick={capturarDaCameraNativa}
          style={{
            width: '100%',
            padding: 14,
            background: '#2f6b3a',
            color: '#fff',
            border: 'none',
            borderRadius: 10,
            fontWeight: 600,
            fontSize: 14,
            cursor: 'pointer',
            minHeight: 48,
          }}
        >
          📷 Tirar foto com a câmera
        </button>
      )}
      <input
        type="file"
        accept={accept}
        onChange={selecionarDaGaleria}
        style={{
          width: '100%',
          padding: 12,
          borderRadius: 10,
          border: '1px solid #e5e4e7',
          background: '#f4f3ec',
          fontSize: 14,
          minHeight: 48,
        }}
      />
    </div>
  )
}
