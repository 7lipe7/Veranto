import { useCallback, useState } from 'react'
import { RotateCcw, Trash2, Zap } from 'lucide-react'
import { gerarImagemAi, criarImagemGeradaIA, dataUrlDeBase64 } from '@/lib/ai'
import { showAlert } from '@/lib/swal'
import type { ImagemGeradaIA } from '@/types'
import './GeradorImagemIA.css'

const PROMPT_PADRAO = `Transforme a imagem enviada em uma fotografia fotorrealista de um projeto profissional de paisagismo.

Utilize a imagem original e todos os elementos fornecidos como referências obrigatórias. Converta cada elemento gráfico em sua representação natural e realista, mantendo fielmente sua identidade, formato, posição e proporções.

**Preservação da composição:**
- Mantenha exatamente a disposição dos elementos.
- Respeite as dimensões e os limites do terreno.
- Preserve a perspectiva, o enquadramento e o ângulo da imagem original.
- Não mova, remova ou adicione plantas, árvores, vasos ou estruturas.
- Não altere o desenho original do projeto.

**Realismo visual:**
- Grama com textura natural e variações de tonalidade.
- Árvores e plantas com folhagens detalhadas e naturais.
- Pedras, madeira, terra e outros materiais com texturas realistas.
- Iluminação natural, sombras suaves e profundidade.
- Vegetação com aparência orgânica, sem aspecto artificial ou repetitivo.

**Estilo visual:**
Fotografia profissional de arquitetura paisagística, alta definição, iluminação realista, materiais naturais e excelente nível de detalhamento.

**Resultado esperado:** uma representação fotorrealista do mesmo projeto apresentado na imagem de referência, como se o paisagismo já estivesse construído e fotografado profissionalmente.

A fidelidade ao projeto original é mais importante do que a criatividade. Não invente, reorganize ou modifique elementos.`

interface PropriedadesGeradorImagemIA {
  aberto: boolean
  aoFechar: () => void
  aoAplicarImagem: (url: string) => void
  obterImagemReferencia: () => {
    imagemBase64: string
    canvasWidth: number
    canvasHeight: number
  } | null
}

export function GeradorImagemIA({
  aberto,
  aoFechar,
  aoAplicarImagem,
  obterImagemReferencia,
}: PropriedadesGeradorImagemIA) {
  const [prompt, setPrompt] = useState(PROMPT_PADRAO)
  const [preview, setPreview] = useState<string | null>(null)
  const [imagemGerada, setImagemGerada] = useState<ImagemGeradaIA | null>(null)
  const [gerando, setGerando] = useState(false)
  const [usarIntegracaoFotografica, setUsarIntegracaoFotografica] = useState(true)

  const gerarImagem = useCallback(async () => {
    // Quando integração fotográfica está ativa, o prompt de sistema já fornece o conteúdo.
    // Só bloqueia se não houver prompt do usuário E não houver integração fotográfica.
    if (!prompt.trim() && !usarIntegracaoFotografica || gerando) return

    setPreview(null)
    setImagemGerada(null)
    setGerando(true)

    try {
      const referencia = obterImagemReferencia()
      if (!referencia) throw new Error('A prancheta ainda não está pronta para gerar a imagem.')

      const resultado = await gerarImagemAi({
        prompt: prompt.trim(),
        ...referencia,
        usarIntegracaoFotografica,
      })

      if (!resultado.sucesso) {
      showAlert.error('Erro ao gerar imagem com IA', resultado.erro)
        return
      }

      const imagem = criarImagemGeradaIA(prompt.trim(), resultado.imagemBase64)
      const url = dataUrlDeBase64(resultado.imagemBase64)

      setPreview(url)
      setImagemGerada(imagem)
    } catch (erro) {
      showAlert.error('Erro inesperado ao gerar imagem', erro instanceof Error ? erro.message : String(erro))
    } finally {
      setGerando(false)
    }
  }, [gerando, obterImagemReferencia, prompt, usarIntegracaoFotografica])

  const aplicarComoFundo = () => {
    if (!imagemGerada) return
    aoAplicarImagem(imagemGerada.url)
    aoFechar()
  }

  if (!aberto) return null

  return (
    <div className="gerador-ia__overlay" onClick={aoFechar}>
      <div
        className="gerador-ia__painel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="gerador-ia__cabecalho">
          <span className="gerador-ia__icone"><Zap size={20} /></span>
          <h2 className="gerador-ia__titulo">Gerar cenário com IA</h2>
          <button className="gerador-ia__fechar" onClick={aoFechar} aria-label="Fechar">✕</button>
        </div>

        <div className="gerador-ia__conteudo">
          <div className="gerador-ia__campo">
            <label className="gerador-ia__rotulo">Descreva o cenário desejado</label>
            <textarea
              className="gerador-ia__entrada"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ex.: jardim tropical com palmeiras ao redor de uma piscina"
              rows={8}
              maxLength={2048}
            />
            <span className="gerador-ia__contador">{prompt.length}/2048</span>
          </div>

          <div className="gerador-ia__opcao">
            <label className="gerador-ia__label-opcao">
              <input
                type="checkbox"
                checked={usarIntegracaoFotografica}
                onChange={(e) => setUsarIntegracaoFotografica(e.target.checked)}
              />
              Integração fotográfica (fidelidade absoluta — preserva elementos PNG)
            </label>
          </div>

          <div className="gerador-ia__acoes">
            <button
              className="gerador-ia__botao gerador-ia__botao--gerar"
              onClick={gerarImagem}
              disabled={(!prompt.trim() && !usarIntegracaoFotografica) || gerando}
            >
              {gerando ? 'Gerando imagem…' : 'Gerar imagem'}
            </button>
          </div>

          {preview && (
            <div className="gerador-ia__preview">
              <img src={preview} alt="Pré-visualização" className="gerador-ia__imagem" />
              <div className="gerador-ia__preview-acoes">
                <button
                  className="gerador-ia__botao gerador-ia__botao--aplicar"
                  onClick={aplicarComoFundo}
                  disabled={!imagemGerada}
                >
                  Aplicar como fundo
                </button>
                <button
                  className="gerador-ia__botao gerador-ia__botao--secundario"
                  onClick={() => {
                    setPreview(null)
                    setImagemGerada(null)
                  }}
                >
                  <RotateCcw size={16} /> Gerar outra
                </button>
                <button
                  className="gerador-ia__botao gerador-ia__botao--secundario gerador-ia__botao--excluir"
                  onClick={() => {
                    setPreview(null)
                    setImagemGerada(null)
                  }}
                  aria-label="Excluir pré-visualização"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
