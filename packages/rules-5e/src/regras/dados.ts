/*
 * Dados. O motor nunca sorteia sozinho: quem chama injeta o `Sorteio`. No
 * servidor ele vem do gerador auditável; nos testes, de uma sequência fixa ou
 * de `criarGerador` com uma semente.
 */

/** Devolve um número inteiro de 1 a `lados`. */
export type Sorteio = (lados: number) => number;

/** Uma expressão como "2d6 + 3": quantos dados, de quantos lados, e o que soma no fim. */
export interface Expressao {
  quantidade: number;
  lados: number;
  modificador: number;
}

const formato = /^\s*(\d+)\s*d\s*(\d+)(?:\s*([+-])\s*(\d+))?/i;

/**
 * Lê o começo de uma expressão como "1d8 + 3 cortante" ou "2d6-1". Um número
 * sozinho, como o "1" de dano da zarabatana, vale como modificador fixo.
 */
export function lerExpressao(texto: string): Expressao | undefined {
  const partes = formato.exec(texto);
  if (partes === null) {
    const fixo = /^\s*(\d+)\s*$/.exec(texto);
    return fixo ? { quantidade: 0, lados: 0, modificador: Number(fixo[1]) } : undefined;
  }
  const [, quantidade, lados, sinal, valor] = partes;
  const modificador = valor === undefined ? 0 : Number(valor) * (sinal === "-" ? -1 : 1);
  return { quantidade: Number(quantidade), lados: Number(lados), modificador };
}

/** Média de uma expressão de dano como "2d6 cortante" ou "1d8 + 3 cortante". */
export function danoMedio(dano: string): number | undefined {
  const expressao = lerExpressao(dano);
  if (expressao === undefined) return undefined;
  return (expressao.quantidade * (expressao.lados + 1)) / 2 + expressao.modificador;
}

/** Rola uma expressão e devolve o total e cada dado. */
export function rolarExpressao(
  texto: string,
  sortear: Sorteio,
): { total: number; dados: number[]; modificador: number } | undefined {
  const expressao = lerExpressao(texto);
  if (expressao === undefined) return undefined;
  const dados = Array.from({ length: expressao.quantidade }, () => sortear(expressao.lados));
  const total = dados.reduce((soma, dado) => soma + dado, expressao.modificador);
  return { total, dados, modificador: expressao.modificador };
}

/** Rola uma expressão de dano; texto que não é expressão dá 0. */
export function rolarDano(dano: string, sortear: Sorteio): number {
  return rolarExpressao(dano, sortear)?.total ?? 0;
}

export type ModoDoD20 = "normal" | "vantagem" | "desvantagem";

/** Rola o d20: com vantagem fica o maior de dois, com desvantagem o menor. */
export function rolarD20(
  sortear: Sorteio,
  modo: ModoDoD20 = "normal",
): { resultado: number; dados: number[] } {
  if (modo === "normal") {
    const resultado = sortear(20);
    return { resultado, dados: [resultado] };
  }
  const dados = [sortear(20), sortear(20)];
  const resultado = modo === "vantagem" ? Math.max(...dados) : Math.min(...dados);
  return { resultado, dados };
}

/** Transforma uma fonte uniforme em [0, 1) num `Sorteio`. */
export function sorteioDeAleatorio(aleatorio: () => number): Sorteio {
  return (lados) => 1 + Math.floor(aleatorio() * lados);
}

/**
 * Gerador uniforme em [0, 1) a partir de uma semente (mulberry32). A mesma
 * semente sempre dá a mesma sequência, o que permite repetir uma sessão nos
 * testes. Não é criptográfico: no servidor, a fonte é outra.
 */
export function criarGerador(semente: number): () => number {
  let estado = semente >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
