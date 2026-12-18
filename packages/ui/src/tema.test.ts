import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/*
 * Confere o contraste do tema de alto contraste direto no tema.css: textos
 * com pelo menos 7:1 (WCAG AAA) e molduras com pelo menos 3:1 (WCAG 1.4.11).
 */

const css = readFileSync(join(import.meta.dirname, "estilos", "tema.css"), "utf8");

function variaveisDoBloco(seletor: string): Record<string, string> {
  const inicio = css.indexOf(`${seletor} {`);
  if (inicio < 0) throw new Error(`Bloco ${seletor} não encontrado`);
  const bloco = css.slice(inicio, css.indexOf("}", inicio));
  const cores: Record<string, string> = {};
  for (const [, nome, valor] of bloco.matchAll(/--color-([a-z-]+):\s*(#[0-9a-f]{6})/gi)) {
    if (nome !== undefined && valor !== undefined) cores[nome] = valor;
  }
  return cores;
}

function luminancia(hex: string): number {
  const canais = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r = 0, g = 0, b = 0] = canais.map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a: string, b: string): number {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return ((claro ?? 0) + 0.05) / ((escuro ?? 0) + 0.05);
}

const cores = variaveisDoBloco("html[data-alto-contraste]");
const cor = (nome: string) => {
  const valor = nome === "branco" ? "#ffffff" : cores[nome];
  if (valor === undefined) throw new Error(`Cor ${nome} ausente no alto contraste`);
  return valor;
};

const fundos = ["pedra", "couro", "couro-claro"];
const textos = [
  "pergaminho",
  "pergaminho-suave",
  "ouro",
  "ouro-claro",
  "vida-clara",
  "magia-clara",
  "cura-clara",
];

describe("tema de alto contraste", () => {
  it("troca todas as cores do tema padrão", () => {
    const padrao = variaveisDoBloco("@theme");
    for (const nome of [...fundos, ...textos, "ouro-escuro", "vida", "magia", "cura"]) {
      expect(padrao[nome], nome).toBeDefined();
      expect(cores[nome], nome).not.toBe(padrao[nome]);
    }
  });

  it.each(fundos.flatMap((fundo) => textos.map((texto) => [texto, fundo] as const)))(
    "texto %s sobre %s tem pelo menos 7:1",
    (texto, fundo) => {
      expect(contraste(cor(texto), cor(fundo))).toBeGreaterThanOrEqual(7);
    },
  );

  it.each([
    ["pedra", "ouro"],
    ["pedra", "ouro-claro"],
    ["pedra", "pergaminho"],
    ["branco", "vida"],
    ["branco", "vida-intensa"],
    ["branco", "magia"],
    ["branco", "cura"],
  ] as const)("texto %s sobre %s (botões e superfícies) tem pelo menos 7:1", (texto, fundo) => {
    expect(contraste(cor(texto), cor(fundo))).toBeGreaterThanOrEqual(7);
  });

  it.each(fundos)("moldura ouro-escuro sobre %s tem pelo menos 3:1", (fundo) => {
    expect(contraste(cor("ouro-escuro"), cor(fundo))).toBeGreaterThanOrEqual(3);
  });
});
