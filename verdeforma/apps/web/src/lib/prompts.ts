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
export const PROMPT_INTEGRACAO_FOTOGRAFICA_PNG = `A fidelidade ao projeto original é mais importante do que a criatividade. Não invente, reorganize ou modifique elementos.`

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
