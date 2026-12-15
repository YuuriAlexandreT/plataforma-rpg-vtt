import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Tabela } from "./tabela.ts";

export interface Pacote {
  nome: string;
  pasta: string;
  dependencias: string[];
}

/** Lê o package.json de cada pasta e devolve o nome e as dependências @vtt/. */
export function lerPacotes(raiz: string, pastas: readonly string[]): Pacote[] {
  return pastas.map((pasta) => {
    const dados = JSON.parse(readFileSync(join(raiz, pasta, "package.json"), "utf8")) as {
      name: string;
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const todas = { ...dados.dependencies, ...dados.devDependencies };
    return {
      nome: dados.name,
      pasta,
      dependencias: Object.keys(todas).filter((nome) => nome.startsWith("@vtt/")),
    };
  });
}

/** Cada dependência interna que a tabela não permite, como texto para a mensagem do teste. */
export function violacoes(pacotes: readonly Pacote[], tabela: Tabela): string[] {
  const erros: string[] = [];
  for (const pacote of pacotes) {
    const regra = tabela.pacotes[pacote.nome];
    if (regra === undefined) {
      if (tabela.ferramentas.includes(pacote.nome)) {
        for (const dep of pacote.dependencias) erros.push(`${pacote.nome} → ${dep} (ferramenta)`);
      } else {
        erros.push(`${pacote.nome} não está na tabela`);
      }
      continue;
    }
    if (regra.pasta !== pacote.pasta) erros.push(`${pacote.nome} mora em ${pacote.pasta}`);
    for (const dep of pacote.dependencias) {
      if (!regra.pode.includes(dep)) erros.push(`${pacote.nome} → ${dep}`);
    }
  }
  return erros;
}
