import type { DescricaoDoModulo } from "./modulo.js";

export type { DescricaoDoModulo } from "./modulo.js";
export { criarCliente, type OpcoesDoBanco, type PrismaClient } from "./cliente.js";

export const modulo: DescricaoDoModulo = {
  nome: "@vtt/db",
  descricao: "Esquema Prisma, migrações e repositórios",
  estado: "demonstrativo",
};
