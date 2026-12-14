import licencaCinzel from "@fontsource-variable/cinzel/LICENSE?raw";
import licencaGaramond from "@fontsource-variable/eb-garamond/LICENSE?raw";
import licencaInter from "@fontsource-variable/inter/LICENSE?raw";
import { icones } from "./icones/gerados.ts";
import type { DadosDoIcone } from "./icones/tipos.ts";

export interface CreditoDeFonte {
  nome: string;
  uso: string;
  licenca: "OFL-1.1";
  /** Texto completo da licença, que a OFL exige que acompanhe as fontes. */
  textoDaLicenca: string;
}

export const creditosDeFontes: readonly CreditoDeFonte[] = [
  { nome: "Cinzel", uso: "Títulos e nomes", licenca: "OFL-1.1", textoDaLicenca: licencaCinzel },
  {
    nome: "EB Garamond",
    uso: "Textos narrativos",
    licenca: "OFL-1.1",
    textoDaLicenca: licencaGaramond,
  },
  { nome: "Inter", uso: "Menus e números", licenca: "OFL-1.1", textoDaLicenca: licencaInter },
];

export interface CreditoDeAutor {
  autor: string;
  site?: string;
  licenca: DadosDoIcone["licenca"];
  icones: DadosDoIcone[];
}

/** Agrupa os ícones por autor, como pede o game-icons ("Icons made by {author}"). */
export function agruparIconesPorAutor(
  lista: readonly DadosDoIcone[] = Object.values(icones),
): CreditoDeAutor[] {
  const porAutor = new Map<string, CreditoDeAutor>();
  for (const icone of lista) {
    const chave = `${icone.autor}|${icone.licenca}`;
    const existente = porAutor.get(chave);
    if (existente === undefined) {
      const credito: CreditoDeAutor = {
        autor: icone.autor,
        licenca: icone.licenca,
        icones: [icone],
      };
      if (icone.site !== undefined) credito.site = icone.site;
      porAutor.set(chave, credito);
    } else {
      existente.icones = [...existente.icones, icone];
    }
  }
  return [...porAutor.values()].sort((a, b) => a.autor.localeCompare(b.autor));
}
