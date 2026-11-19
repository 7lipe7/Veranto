/**
 * Prompt de sistema para integração fotográfica de elementos PNG.
 *
 * Usado quando a IA deve gerar uma imagem fotorrealista incorporando elementos
 * PNG (plantas, árvores, arbustos, etc.) como se já estivessem presentes no
 * ambiente no momento da captura da fotografia original.
 *
 * Regras centrais:
 * - NÃO criar novos objetos nem inventar detalhes.
 * - Preservar identidade, cores, formato e características originais.
 * - Eliminar aparência de recorte digital, halos, contornos e fundos residuais.
 * - Harmonizar iluminação, exposição, temperatura de cor, contraste e nitidez.
 * - Criar somente sombras de contato necessárias.
 * - Proibição absoluta de adicionar raízes, pedras, flores, folhas, galhos,
 *   arbustos, grama, caminhos, vasos, móveis, estruturas ou qualquer texto.
 */
export const PROMPT_INTEGRACAO_FOTOGRAFICA_PNG = `*Tratamento de fundos brancos e bordas dos elementos:**

- Remova completamente qualquer fundo branco, cinza ou de outra cor que pertença ao arquivo PNG e não ao objeto representado.
- Não preserve retângulos, quadrados, áreas claras ou fundos sólidos ao redor dos elementos.
- Identifique o limite real do objeto, preservando sua silhueta natural.
- Elimine halos brancos, contornos claros e pixels residuais nas bordas.
- Faça a transição entre o objeto e o cenário de forma natural, sem linhas brancas ou margens artificiais.
- Preserve todas as cores e detalhes originais do objeto.
- Não confunda partes naturalmente brancas do objeto, como flores, folhas ou pedras, com o fundo que deve ser removido.

**Regra:** somente o objeto deve permanecer. O fundo original do recorte não deve aparecer na fotografia final.`

/**
 * Monta o prompt final combinando a descrição do usuário com o prompt de sistema
 * de integração fotográfica, quando aplicável.
 */
export function montarPromptIntegrado(
  promptUsuario: string,
  usarIntegracaoFotografica: boolean,
): string {
  if (!usarIntegracaoFotografica) {
    return promptUsuario
  }
  return `${promptUsuario}\n\n${PROMPT_INTEGRACAO_FOTOGRAFICA_PNG}`
}
