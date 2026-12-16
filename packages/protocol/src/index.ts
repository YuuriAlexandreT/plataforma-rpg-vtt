import type { DescricaoDoModulo } from "./modulo.js";

export type { DescricaoDoModulo, EstadoDoModulo } from "./modulo.js";

export const modulo: DescricaoDoModulo = {
  nome: "@vtt/protocol",
  descricao: "Contratos: tipos do domínio, comandos, eventos e esquemas Zod",
  estado: "demonstrativo",
};

/**
 * Versão do contrato. A versão maior sobe quando uma mudança quebra quem usa
 * o pacote (veja o README).
 */
export const versaoDoProtocolo = "0.3.0";

export * from "./dominio/personagem.js";
export * from "./dominio/itens.js";
export * from "./dominio/magias.js";
export * from "./dominio/mesa.js";
export * from "./dominio/editor.js";
export * from "./dominio/mestre.js";
export * from "./contas.js";
export * from "./campanhas.js";
export * from "./api.js";
export * from "./conteudo.js";
