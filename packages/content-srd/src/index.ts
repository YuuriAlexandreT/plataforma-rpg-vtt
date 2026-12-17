import type { DescricaoDoModulo } from "./modulo.js";

export type { DescricaoDoModulo } from "./modulo.js";

export const modulo: DescricaoDoModulo = {
  nome: "@vtt/content-srd",
  descricao: "Importador do SRD 5.2.1",
  estado: "demonstrativo",
};

/*
 * Amostra do protótipo: um recorte pequeno do SRD 5.2.1 (CC-BY-4.0), resumido
 * em PT-BR, que as telas usam enquanto o importador não existe.
 */
export {
  EQUIPAMENTO_DA_CLASSE,
  NOMES_DOS_ATRIBUTOS,
  OPCOES_DE_ANTECEDENTE,
  OPCOES_DE_CLASSE,
  OPCOES_DE_RACA,
  PERICIAS_DA_CLASSE,
  SUGESTAO_DE_ATRIBUTOS,
  type OpcaoDeCriacao,
} from "./amostra/criacao.js";
export { MAGIAS_DA_AMOSTRA } from "./amostra/magias.js";
export { CATALOGO_DE_ITENS } from "./amostra/itens.js";
export { BIBLIOTECA_DE_CRIATURAS, FICHAS_DO_EDITOR } from "./amostra/criaturas.js";

/* SRD 5.2.1 completo, importado de 5e-bits/5e-srd-api. */
export { buscarNoConteudo, carregarConteudo } from "./conteudo.js";
/** Atribuição exigida pela CC-BY-4.0: quem mostra este conteúdo mostra também este texto. */
export { ATRIBUICAO_DO_SRD } from "@vtt/protocol";
