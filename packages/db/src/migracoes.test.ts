import { randomUUID } from "node:crypto";
import pg from "pg";
import { afterAll, describe, expect, it } from "vitest";
import { aplicarMigracoes, desfazerMigracoes, listarMigracoes } from "./migracoes.js";
import { apagarEsquema, URL_DO_BANCO_DE_TESTE } from "./teste/index.js";

const esquema = `teste_migracoes_${randomUUID().slice(0, 8)}`;

async function tabelas(): Promise<string[]> {
  const conexao = new pg.Client({ connectionString: URL_DO_BANCO_DE_TESTE });
  await conexao.connect();
  try {
    const resultado = await conexao.query<{ table_name: string }>(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = $1 ORDER BY table_name",
      [esquema],
    );
    return resultado.rows.map((linha) => linha.table_name);
  } finally {
    await conexao.end();
  }
}

describe("migrações num PostgreSQL real", () => {
  afterAll(() => apagarEsquema(URL_DO_BANCO_DE_TESTE, esquema));

  it("toda migração tem a descida", () => {
    expect(listarMigracoes().length).toBeGreaterThan(0);
  });

  it("sobem, descem e sobem de novo", { timeout: 60_000 }, async () => {
    aplicarMigracoes(URL_DO_BANCO_DE_TESTE, esquema);
    expect(await tabelas()).toEqual([
      "_prisma_migrations",
      "campanhas",
      "contas_de_acesso",
      "convites",
      "participacoes",
      "sessoes",
      "usuarios",
      "verificacoes",
    ]);

    const desfeitas = await desfazerMigracoes(URL_DO_BANCO_DE_TESTE, esquema);
    expect(desfeitas).toEqual([...listarMigracoes()].reverse());
    expect(await tabelas()).toEqual(["_prisma_migrations"]);

    aplicarMigracoes(URL_DO_BANCO_DE_TESTE, esquema);
    expect(await tabelas()).toContain("campanhas");
  });
});
