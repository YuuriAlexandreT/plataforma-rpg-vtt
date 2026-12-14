/**
 * Verifica as licenças instaladas. Sai com código 1 se encontrar alguma
 * dependência fora da política em politica.json.
 *
 * Uso: pnpm licenses:check
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { lerSaidaDoPnpm, verificar, type Pacote, type Violacao } from "./politica.ts";

interface ArquivoDePolitica {
  produto: { permitidas: string[] };
  desenvolvimento: { permitidasAlemDoProduto: string[] };
  excecoes: Record<string, string>;
}

const arquivo = JSON.parse(
  readFileSync(new URL("../politica.json", import.meta.url), "utf8"),
) as ArquivoDePolitica;
const excecoes = Object.fromEntries(
  Object.entries(arquivo.excecoes).filter(([chave]) => !chave.startsWith("$")),
);

function listar(escopo: "--prod" | "--dev"): Pacote[] {
  const saida = execFileSync("pnpm", ["licenses", "list", "--json", "--recursive", escopo], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  return lerSaidaDoPnpm(saida);
}

function relatar(titulo: string, pacotes: Pacote[], violacoes: Violacao[]): void {
  console.log(`${titulo}: ${String(pacotes.length)} pacotes verificados.`);
  for (const { pacote, motivo } of violacoes) {
    console.error(`  ✗ ${pacote.nome}@${pacote.versoes.join(", ")}: ${motivo}`);
  }
}

const produto = listar("--prod");
const desenvolvimento = listar("--dev");
const violacoesProduto = verificar(produto, {
  permitidas: arquivo.produto.permitidas,
  excecoes,
});
const violacoesDesenvolvimento = verificar(desenvolvimento, {
  permitidas: [...arquivo.produto.permitidas, ...arquivo.desenvolvimento.permitidasAlemDoProduto],
  excecoes,
});

relatar("Produto", produto, violacoesProduto);
relatar("Desenvolvimento", desenvolvimento, violacoesDesenvolvimento);

if (violacoesProduto.length + violacoesDesenvolvimento.length > 0) {
  console.error(
    "\nLicenças fora da política. Veja docs/processo.md e registre a análise em docs/dependencias.md.",
  );
  process.exitCode = 1;
} else {
  console.log("Todas as licenças estão de acordo com a política.");
}
