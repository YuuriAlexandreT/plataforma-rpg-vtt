import type { Tabela } from "./tabela.ts";

/*
 * Gera, a partir da tabela, as regras no-restricted-imports do ESLint:
 * um pacote só importa os módulos internos que a tabela permite, e uma
 * funcionalidade do web só usa outra pelo index.ts dela, e só se a tabela
 * permitir. O eslint.config.js da raiz usa estas regras.
 */

interface Padrao {
  group?: string[];
  regex?: string;
  message: string;
}

export interface ConfigDeFronteira {
  files: string[];
  rules: { "no-restricted-imports": ["error", { patterns: Padrao[] }] };
}

const ARQUIVOS = "**/*.{ts,tsx,js,mjs}";

function padroesDoPacote(tabela: Tabela, nome: string): Padrao[] {
  const pode = tabela.pacotes[nome]?.pode ?? [];
  const proibidos = [...Object.keys(tabela.pacotes), ...tabela.ferramentas].filter(
    (outro) => outro !== nome && !pode.includes(outro),
  );
  const padroes: Padrao[] = [];
  if (proibidos.length > 0) {
    padroes.push({
      group: proibidos.flatMap((outro) => [outro, `${outro}/*`]),
      message: `${nome} não pode depender deste módulo (tools/fronteiras/fronteiras.json).`,
    });
  }
  return padroes;
}

function escapar(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function padroesDaFuncionalidade(tabela: Tabela, nome: string): Padrao[] {
  const { pode } = tabela.funcionalidadesDoWeb;
  const permitidas = pode[nome] ?? [];
  const padroes: Padrao[] = [];
  for (const outra of Object.keys(pode)) {
    if (outra === nome) continue;
    const inicio = `^(\\.\\./)+${escapar(outra)}/`;
    if (outra === "nucleo" && nome !== "nucleo") continue;
    if (nome === "nucleo" || !permitidas.includes(outra)) {
      padroes.push({
        regex: inicio,
        message: `A funcionalidade ${nome} não pode usar ${outra} (tools/fronteiras/fronteiras.json).`,
      });
    } else {
      padroes.push({
        regex: `${inicio}(?!index\\.ts$)`,
        message: `Use ${outra} só pelo index.ts dela.`,
      });
    }
  }
  return padroes;
}

export function regrasDeFronteira(tabela: Tabela): ConfigDeFronteira[] {
  const configs: ConfigDeFronteira[] = [];
  const web = tabela.funcionalidadesDoWeb;
  const nomeDoWeb = Object.keys(tabela.pacotes).find((nome) =>
    web.pasta.startsWith(`${tabela.pacotes[nome]?.pasta ?? ""}/`),
  );
  for (const [nome, { pasta }] of Object.entries(tabela.pacotes)) {
    configs.push({
      files: [`${pasta}/${ARQUIVOS}`],
      rules: { "no-restricted-imports": ["error", { patterns: padroesDoPacote(tabela, nome) }] },
    });
  }
  // Uma regra mais específica substitui a do pacote: os padrões do web vão junto.
  const doWeb = nomeDoWeb === undefined ? [] : padroesDoPacote(tabela, nomeDoWeb);
  for (const nome of Object.keys(web.pode)) {
    configs.push({
      files: [`${web.pasta}/${nome}/${ARQUIVOS}`],
      rules: {
        "no-restricted-imports": [
          "error",
          { patterns: [...doWeb, ...padroesDaFuncionalidade(tabela, nome)] },
        ],
      },
    });
  }
  return configs;
}
