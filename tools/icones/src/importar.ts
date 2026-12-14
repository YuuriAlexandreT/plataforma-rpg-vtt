/**
 * Funções puras do importador de ícones do game-icons.net.
 * Não acessam disco, para serem testadas isoladamente.
 */

export interface Autor {
  /** Nome da pasta no repositório game-icons/icons, por exemplo "lorc". */
  pasta: string;
  nome: string;
  site?: string;
  licenca: "CC-BY-3.0" | "CC0-1.0";
}

export interface IconeSelecionado {
  /** Nome usado no código, em português: "atacar". */
  nome: string;
  /** Pasta do autor no repositório. */
  autor: string;
  /** Nome do arquivo sem extensão: "crossed-swords". */
  arquivo: string;
}

export interface IconeImportado {
  nome: string;
  caminhos: string[];
  autor: string;
  site?: string;
  licenca: Autor["licenca"];
  origem: string;
}

/** Transforma "Viscious Speed" em "viscious-speed", como as pastas do repositório. */
export function pastaDoNome(nome: string): string {
  return nome
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Lê o license.txt do repositório, que tem uma linha por autor:
 * "- Nome, https://site - CC0". Sem a marca CC0, a licença é CC BY 3.0.
 */
export function lerAutores(licenseTxt: string): Map<string, Autor> {
  const autores = new Map<string, Autor>();
  for (const linha of licenseTxt.split(/\r?\n/)) {
    const correspondencia = /^-\s+(.+)$/.exec(linha.trim());
    if (correspondencia?.[1] === undefined) continue;
    let resto = correspondencia[1].trim();
    let licenca: Autor["licenca"] = "CC-BY-3.0";
    const cc0 = /\s+-\s+CC0\s*$/i;
    if (cc0.test(resto)) {
      licenca = "CC0-1.0";
      resto = resto.replace(cc0, "");
    }
    const [nome = "", site] = resto.split(/,\s+/, 2);
    const autor: Autor = { pasta: pastaDoNome(nome), nome: nome.trim(), licenca };
    if (site !== undefined && site.trim() !== "") autor.site = site.trim();
    autores.set(autor.pasta, autor);
  }
  return autores;
}

const FUNDO = /^M0 0h512v512H0z$/;

/**
 * Extrai os caminhos de um SVG do game-icons, sem o quadrado preto de fundo.
 * Recusa SVGs com outros elementos (gradientes, grupos com transformações),
 * porque o componente só desenha caminhos com a cor atual do texto.
 */
export function extrairCaminhos(svg: string): string[] {
  const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1];
  if (viewBox !== "0 0 512 512") {
    throw new Error(`viewBox inesperado: ${viewBox ?? "ausente"}`);
  }
  const elementos = [...svg.matchAll(/<(\w+)[\s>]/g)].map((m) => m[1]);
  const outros = elementos.filter((nome) => nome !== "svg" && nome !== "path");
  if (outros.length > 0) {
    throw new Error(`elementos não suportados: ${[...new Set(outros)].join(", ")}`);
  }
  const caminhos = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)]
    .map((m) => m[1] ?? "")
    .filter((d) => d !== "" && !FUNDO.test(d));
  if (caminhos.length === 0) throw new Error("nenhum caminho encontrado");
  return caminhos;
}

export function importarIcone(
  selecao: IconeSelecionado,
  svg: string,
  autores: ReadonlyMap<string, Autor>,
): IconeImportado {
  const autor = autores.get(selecao.autor);
  if (autor === undefined) {
    throw new Error(`autor "${selecao.autor}" não está no license.txt (ícone ${selecao.nome})`);
  }
  const icone: IconeImportado = {
    nome: selecao.nome,
    caminhos: extrairCaminhos(svg),
    autor: autor.nome,
    licenca: autor.licenca,
    origem: `https://game-icons.net/1x1/${selecao.autor}/${selecao.arquivo}.html`,
  };
  if (autor.site !== undefined) icone.site = autor.site;
  return icone;
}

/** Gera o módulo TypeScript que o pacote ui importa. */
export function gerarModulo(icones: readonly IconeImportado[], versao: string): string {
  const nomes = icones.map((icone) => icone.nome);
  const repetidos = nomes.filter((nome, indice) => nomes.indexOf(nome) !== indice);
  if (repetidos.length > 0) throw new Error(`nomes repetidos: ${repetidos.join(", ")}`);

  const ordenados = [...icones].sort((a, b) => a.nome.localeCompare(b.nome));
  const corpo = ordenados.map(
    (icone) => `  ${JSON.stringify(icone.nome)}: ${JSON.stringify(icone)},`,
  );
  return [
    "// Arquivo gerado por tools/icones. Não edite à mão: altere selecao.json e rode",
    "// `pnpm icones:gerar <pasta do clone de game-icons/icons>`.",
    `// Origem: github.com/game-icons/icons, commit ${versao}.`,
    "",
    'import type { DadosDoIcone } from "./tipos.ts";',
    "",
    "export const icones = {",
    ...corpo,
    "} as const satisfies Record<string, DadosDoIcone>;",
    "",
    "export type NomeDoIcone = keyof typeof icones;",
    "",
  ].join("\n");
}
