import './ControlesTela.css'

interface PropriedadesControlesTela {
  largura: number
  altura: number
  larguraAtual: number
  alturaAtual: number
  aoAlterarLargura: (valor: number) => void
  aoAlterarAltura: (valor: number) => void
  aoAplicar: () => void
}

export function ControlesTela({
  largura,
  altura,
  larguraAtual,
  alturaAtual,
  aoAlterarLargura,
  aoAlterarAltura,
  aoAplicar,
}: PropriedadesControlesTela) {
  return (
    <header className="controles-tela">
      <span className="controles-tela__marca">VerdeForma • Editor</span>
      <div className="controles-tela__acoes">
        <label className="controles-tela__campo">
          <span>Largura</span>
          <input type="number" value={largura} onChange={(evento) => aoAlterarLargura(Number.parseInt(evento.target.value, 10) || 1200)} />
        </label>
        <label className="controles-tela__campo">
          <span>Altura</span>
          <input type="number" value={altura} onChange={(evento) => aoAlterarAltura(Number.parseInt(evento.target.value, 10) || 800)} />
        </label>
        <button className="controles-tela__aplicar" onClick={aoAplicar}>Aplicar</button>
        <span className="controles-tela__dimensoes">{larguraAtual} × {alturaAtual} px</span>
      </div>
    </header>
  )
}
