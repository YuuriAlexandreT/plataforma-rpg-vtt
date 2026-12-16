import type { DescricaoDoModulo } from "./modulo.js";

export type { DescricaoDoModulo } from "./modulo.js";
export { criarCliente, type OpcoesDoBanco, type PrismaClient } from "./cliente.js";
export { aplicarMigracoes, desfazerMigracoes, listarMigracoes } from "./migracoes.js";
export {
  criarRepositorioDeCampanhas,
  type RepositorioDeCampanhas,
} from "./repositorios/campanhas.js";
export {
  criarRepositorioDeConvites,
  type NovoConvite,
  type RepositorioDeConvites,
  type ResultadoDoConvite,
} from "./repositorios/convites.js";
export {
  CODIGO_DO_CONVITE_DE_EXEMPLO,
  EMAIL_DA_CONTA_DE_TESTE,
  semearExemplos,
  type OpcoesDaSemente,
} from "./semente.js";

export const modulo: DescricaoDoModulo = {
  nome: "@vtt/db",
  descricao: "Esquema Prisma, migrações e repositórios",
  estado: "demonstrativo",
};
