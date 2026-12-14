/**
 * Uso: pnpm icones:gerar <pasta do clone de github.com/game-icons/icons>
 *
 * Lê packages/ui/src/icones/selecao.json e gera packages/ui/src/icones/gerados.ts
 * com os caminhos de cada ícone e o autor e a licença dele.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gerarModulo, importarIcone, lerAutores, type IconeSelecionado } from "./importar.ts";

const repositorio = process.argv[2];
if (repositorio === undefined) {
  console.error("Informe a pasta do clone de github.com/game-icons/icons.");
  process.exit(1);
}

const pastaDosIcones = new URL("../../../packages/ui/src/icones/", import.meta.url);
const selecao = JSON.parse(
  readFileSync(new URL("selecao.json", pastaDosIcones), "utf8"),
) as IconeSelecionado[];
const autores = lerAutores(readFileSync(join(repositorio, "license.txt"), "utf8"));
const versao = execFileSync("git", ["-C", repositorio, "rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();

const icones = selecao.map((item) =>
  importarIcone(
    item,
    readFileSync(join(repositorio, item.autor, `${item.arquivo}.svg`), "utf8"),
    autores,
  ),
);
writeFileSync(new URL("gerados.ts", pastaDosIcones), gerarModulo(icones, versao));
console.log(`${String(icones.length)} ícones gerados (game-icons commit ${versao}).`);
