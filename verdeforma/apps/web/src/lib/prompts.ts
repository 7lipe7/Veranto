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
export const PROMPT_INTEGRACAO_FOTOGRAFICA_PNG = `Integração fotográfica dos elementos PNG — Fidelidade absoluta:

Os elementos PNG fornecidos devem ser incorporados à imagem como se já estivessem presentes no ambiente no momento em que a fotografia foi tirada.

Não crie novos objetos. Não invente detalhes. Não complemente o paisagismo com elementos que não estejam presentes nas referências.

Integração dos elementos:
- Preserve a identidade, as cores, o formato e as características originais de cada elemento.
- Elimine a aparência de recorte digital e sobreposição.
- Harmonize iluminação, exposição, temperatura de cor, contraste e nitidez com a fotografia original.
- Crie somente sombras de contato necessárias para integrar os objetos existentes.
- Ajuste a perspectiva e a escala sem alterar a composição.
- Elimine fundos residuais, quadrados, retângulos, halos e contornos artificiais dos PNGs.
- Preserve a aparência natural dos elementos sem acrescentar detalhes inexistentes.

Proibição absoluta de novos elementos:
- NÃO adicionar raízes que não estejam visíveis nas referências.
- NÃO adicionar pedras, flores, folhas, galhos ou arbustos.
- NÃO criar novas plantas ou árvores.
- NÃO adicionar grama, caminhos, vasos, móveis ou estruturas extras.
- NÃO inventar texturas que representem novos objetos.
- NÃO preencher espaços vazios com elementos decorativos.
- NÃO modificar ou complementar os objetos originais.

Resultado esperado:
Uma fotografia fotorrealista do projeto original, utilizando exclusivamente os elementos presentes na imagem de referência e nos PNGs fornecidos. A IA deve modificar somente a representação visual dos elementos existentes, tornando-os naturalmente integrados à fotografia.

REGRA PRIORITÁRIA: FIDELIDADE AO CONTEÚDO ORIGINAL. É proibido adicionar qualquer elemento novo, mesmo que isso aparentemente melhore a estética do paisagismo.`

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
