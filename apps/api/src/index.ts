import type { DescricaoDoModulo } from "./modulo.js";

export type { DescricaoDoModulo } from "./modulo.js";
export { criarApi, type Api, type DependenciasDaApi } from "./aplicacao.js";
export { criarCarteiroDeRegistro, type Carteiro, type MensagemDeRecuperacao } from "./carteiro.js";
export { lerConfiguracao, type Configuracao } from "./configuracao.js";

export const modulo: DescricaoDoModulo = {
  nome: "@vtt/api",
  descricao: "API Fastify: contas, campanhas, convites e permissões",
  estado: "demonstrativo",
};
