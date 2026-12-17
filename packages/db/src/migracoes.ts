import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

/*
 * Migrações. Subir usa o `prisma migrate deploy`. O Prisma não desce
 * migrações, então cada pasta tem um down.sql (gerado com
 * `prisma migrate diff`) que `desfazerMigracoes` aplica na ordem inversa.
 */

const raizDoPacote = join(dirname(fileURLToPath(import.meta.url)), "..");
const pastaDasMigracoes = join(raizDoPacote, "prisma", "migracoes");

/** Nomes das migrações, da mais antiga para a mais nova. */
export function listarMigracoes(): string[] {
  return readdirSync(pastaDasMigracoes, { withFileTypes: true })
    .filter((entrada) => entrada.isDirectory())
    .map((entrada) => entrada.name)
    .sort();
}

function urlComEsquema(url: string, esquema: string): string {
  const endereco = new URL(url);
  endereco.searchParams.set("schema", esquema);
  return endereco.toString();
}

/** Aplica as migrações pendentes no esquema dado. */
export function aplicarMigracoes(url: string, esquema = "public"): void {
  execFileSync("pnpm", ["exec", "prisma", "migrate", "deploy"], {
    cwd: raizDoPacote,
    env: { ...process.env, DATABASE_URL: urlComEsquema(url, esquema) },
    stdio: "pipe",
  });
}

/** Desfaz as `quantas` migrações mais novas que estão aplicadas (todas, por padrão). */
export async function desfazerMigracoes(
  url: string,
  esquema = "public",
  quantas = Number.POSITIVE_INFINITY,
): Promise<string[]> {
  const cliente = new pg.Client({ connectionString: url });
  await cliente.connect();
  try {
    await cliente.query(`SET search_path TO "${esquema.replaceAll('"', '""')}"`);
    const aplicadas = await cliente.query<{ migration_name: string }>(
      "SELECT migration_name FROM _prisma_migrations WHERE finished_at IS NOT NULL ORDER BY migration_name DESC",
    );
    const desfeitas: string[] = [];
    for (const { migration_name: nome } of aplicadas.rows.slice(0, quantas)) {
      const descida = readFileSync(join(pastaDasMigracoes, nome, "down.sql"), "utf8");
      await cliente.query("BEGIN");
      try {
        await cliente.query(descida.replaceAll('"public".', ""));
        await cliente.query("DELETE FROM _prisma_migrations WHERE migration_name = $1", [nome]);
        await cliente.query("COMMIT");
      } catch (erro) {
        await cliente.query("ROLLBACK");
        throw erro;
      }
      desfeitas.push(nome);
    }
    return desfeitas;
  } finally {
    await cliente.end();
  }
}
