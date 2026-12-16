import { randomUUID } from "node:crypto";
import pg from "pg";
import { criarCliente, type PrismaClient } from "../cliente.js";
import { aplicarMigracoes } from "../migracoes.js";

/*
 * Banco de teste: um esquema novo do PostgreSQL por chamada, com todas as
 * migrações aplicadas. O endereço vem de DATABASE_URL_TESTE (padrão: o banco
 * local do `docker compose up banco`).
 */

export const URL_DO_BANCO_DE_TESTE =
  process.env["DATABASE_URL_TESTE"] ?? "postgresql://vtt:vtt_local@localhost:5432/vtt";

export interface BancoDeTeste {
  url: string;
  esquema: string;
  cliente: PrismaClient;
  /** Fecha a conexão e apaga o esquema. */
  descartar: () => Promise<void>;
}

export function criarBancoDeTeste(): BancoDeTeste {
  const esquema = `teste_${randomUUID().replaceAll("-", "").slice(0, 12)}`;
  const url = URL_DO_BANCO_DE_TESTE;
  aplicarMigracoes(url, esquema);
  const cliente = criarCliente({ url, esquema });
  return {
    url,
    esquema,
    cliente,
    descartar: async () => {
      await cliente.$disconnect();
      await apagarEsquema(url, esquema);
    },
  };
}

export async function apagarEsquema(url: string, esquema: string): Promise<void> {
  const conexao = new pg.Client({ connectionString: url });
  await conexao.connect();
  try {
    await conexao.query(`DROP SCHEMA IF EXISTS "${esquema.replaceAll('"', '""')}" CASCADE`);
  } finally {
    await conexao.end();
  }
}
