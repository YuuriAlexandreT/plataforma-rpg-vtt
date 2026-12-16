import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./gerado/client.js";

export type { PrismaClient } from "./gerado/client.js";

export interface OpcoesDoBanco {
  /** Endereço do PostgreSQL, como postgresql://usuario:senha@host:5432/banco. */
  url: string;
  /** Esquema do PostgreSQL. Os testes usam um esquema por execução. */
  esquema?: string;
}

/** Abre a conexão com o banco. Quem abre fecha com `$disconnect()`. */
export function criarCliente({ url, esquema }: OpcoesDoBanco): PrismaClient {
  const adaptador = new PrismaPg(
    { connectionString: url },
    esquema === undefined ? undefined : { schema: esquema },
  );
  return new PrismaClient({ adapter: adaptador });
}
