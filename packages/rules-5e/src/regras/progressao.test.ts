import {
  ANTECEDENTES,
  CLASSES,
  esquemaDeClasseDoSrd,
  esquemaDePersonagem,
  RACAS,
  type Atributo,
  type CaracteristicaDoSrd,
  type ClasseDoSrd,
  type IdDaClasse,
  type Personagem,
  type SubclasseDoSrd,
} from "@vtt/protocol";
import { describe, expect, it } from "vitest";
import { bonusDeProficiencia, modificador } from "./basicas.js";
import { classeDeArmadura, criarCalculosDaFicha, vidaMaxima } from "./ficha.js";
import { espacosDeMagia, limiteDePreparadas, quantosTruques } from "./magias.js";
import {
  ataquesPorAcao,
  aumentosDeAtributo,
  caracteristicasAteONivel,
  LINHAGEM_DROW,
  LINHAGEM_ELFO_DA_FLORESTA,
  limiteDeAtributo,
  limiteDeEspecializacoes,
  margemDeCritico,
  recursosDaClasse,
  soproDraconico,
  visaoNoEscuro,
} from "./progressao.js";
import referencia from "./referencia/niveis-do-srd.json" with { type: "json" };
import { item, rotulos, thorin } from "./teste-dados.js";

/*
 * Referência: as tabelas de nível do SRD 5.2.1 como o 5e-srd-api as publica
 * (`referencia/niveis-do-srd.json`), independentes das tabelas do motor.
 */
const NIVEIS = Array.from({ length: 20 }, (_, i) => i + 1);
const tabela = referencia.classes;

function recurso(classe: IdDaClasse, nivel: number, chave: string): number {
  return recursosDaClasse(classe, nivel).find((r) => r.chave === chave)?.valor ?? 0;
}

describe("tabelas de nível batem com o SRD", () => {
  it.each(CLASSES)("%s: proficiência, recursos e magias nos 20 níveis", (classe) => {
    const ref = tabela[classe] as {
      proficiencia: number[];
      retomarFolego?: number[];
      maestrias?: number[];
      ataqueFurtivo?: number[];
      canalizarDivindade?: number[];
      truques?: number[];
      preparadas?: number[];
      espacos?: number[][];
    };
    for (const nivel of NIVEIS) {
      const i = nivel - 1;
      expect(bonusDeProficiencia(nivel), `nível ${String(nivel)}`).toBe(ref.proficiencia[i]);
      if (ref.retomarFolego)
        expect(recurso(classe, nivel, "retomarFolego")).toBe(ref.retomarFolego[i]);
      if (ref.maestrias) expect(recurso(classe, nivel, "maestriasDeArma")).toBe(ref.maestrias[i]);
      if (ref.ataqueFurtivo)
        expect(recurso(classe, nivel, "ataqueFurtivo")).toBe(ref.ataqueFurtivo[i]);
      if (ref.canalizarDivindade) {
        expect(recurso(classe, nivel, "canalizarDivindade")).toBe(ref.canalizarDivindade[i]);
      }
      if (ref.espacos && (classe === "clerigo" || classe === "mago")) {
        expect(espacosDeMagia(nivel)).toEqual(ref.espacos[i]);
        expect(limiteDePreparadas(classe, nivel)).toBe(ref.preparadas?.[i]);
        expect(quantosTruques(nivel)).toBe(ref.truques?.[i]);
      }
    }
  });

  it("os níveis de aumento de atributo são os da tabela de cada classe", () => {
    for (const classe of CLASSES) {
      const caracteristicas = tabela[classe].caracteristicas;
      for (const nivel of NIVEIS) {
        const esperado = caracteristicas
          .slice(0, nivel)
          .filter((ids) => ids.some((id) => id.endsWith("ability-score-improvement"))).length;
        expect(aumentosDeAtributo(classe, nivel), `${classe} ${String(nivel)}`).toBe(esperado);
      }
    }
    expect(limiteDeAtributo(18)).toBe(20);
    expect(limiteDeAtributo(19)).toBe(30);
  });

  it("Ataque Extra, Surto de Ação e Indomável do Guerreiro", () => {
    const ataques = NIVEIS.map((n) => ataquesPorAcao("guerreiro", n));
    const ids = tabela.guerreiro.caracteristicas;
    for (const nivel of NIVEIS) {
      const ganhos = ids
        .slice(0, nivel)
        .flat()
        .filter((id) => /extra-attack/.test(id)).length;
      expect(ataques[nivel - 1]).toBe(1 + ganhos);
      const surtos = ids
        .slice(0, nivel)
        .flat()
        .filter((id) => id === "fighter-action-surge").length;
      expect(recurso("guerreiro", nivel, "surtoDeAcao")).toBe(surtos);
      const indomavel = ids
        .slice(0, nivel)
        .flat()
        .filter((id) => id === "fighter-indomitable").length;
      expect(recurso("guerreiro", nivel, "indomavel")).toBe(indomavel);
    }
    expect(ataquesPorAcao("mago", 20)).toBe(1);
  });

  it("recursos do Mago e margem de crítico do Campeão", () => {
    expect(recurso("mago", 1, "recuperacaoArcana")).toBe(1);
    expect(recurso("mago", 5, "recuperacaoArcana")).toBe(3);
    expect(recurso("mago", 20, "magiasNoGrimorio")).toBe(44);
    expect(margemDeCritico("champion", 2)).toBe(20);
    expect(margemDeCritico("champion", 3)).toBe(19);
    expect(margemDeCritico("champion", 15)).toBe(18);
    expect(margemDeCritico("thief", 20)).toBe(20);
    expect(margemDeCritico(undefined, 20)).toBe(20);
  });

  it("especializações do Ladino e do Mago", () => {
    expect(limiteDeEspecializacoes("ladino", 1)).toBe(2);
    expect(limiteDeEspecializacoes("ladino", 6)).toBe(4);
    expect(limiteDeEspecializacoes("mago", 1)).toBe(0);
    expect(limiteDeEspecializacoes("mago", 2)).toBe(1);
    expect(limiteDeEspecializacoes("guerreiro", 20)).toBe(0);
  });

  it("raças: visão no escuro e sopro dracônico", () => {
    expect(visaoNoEscuro("anao")).toBe(36);
    expect(visaoNoEscuro("elfo")).toBe(18);
    expect(visaoNoEscuro("elfo", LINHAGEM_DROW)).toBe(36);
    expect(visaoNoEscuro("humano")).toBe(0);
    expect(soproDraconico(1)).toEqual({ dados: 1, dado: 10, usos: 2 });
    expect(soproDraconico(5).dados).toBe(2);
    expect(soproDraconico(11).dados).toBe(3);
    expect(soproDraconico(17)).toEqual({ dados: 4, dado: 10, usos: 6 });
  });
});

describe("características por nível", () => {
  const ids = tabela.guerreiro.caracteristicas;
  const caracteristicas: CaracteristicaDoSrd[] = ids.flatMap((doNivel, i) =>
    doNivel
      .filter((id) => !id.endsWith("-subclass"))
      .map((id) => ({
        id,
        idDoSrd: id,
        nome: id,
        classe: "guerreiro" as const,
        subclasse: null,
        nivel: i + 1,
        descricao: "texto",
      })),
  );
  const daSubclasse: CaracteristicaDoSrd[] = [3, 7, 10, 15, 18].map((nivel) => ({
    id: `champion-${String(nivel)}`,
    idDoSrd: `champion-${String(nivel)}`,
    nome: "Campeão",
    classe: "guerreiro",
    subclasse: "champion",
    nivel,
    descricao: "texto",
  }));
  const classe: ClasseDoSrd = esquemaDeClasseDoSrd.parse({
    id: "guerreiro",
    idDoSrd: "fighter",
    nome: "Guerreiro",
    dadoDeVida: 10,
    atributoPrincipal: ["forca"],
    salvaguardas: ["forca", "constituicao"],
    proficiencias: [],
    pericias: { escolha: 2, opcoes: ["Atletismo"] },
    conjuracao: null,
    subclasses: ["champion"],
    niveis: ids.map((doNivel, i) => ({ nivel: i + 1, caracteristicas: doNivel })),
  });
  const campeao: SubclasseDoSrd = {
    id: "champion",
    idDoSrd: "champion",
    nome: "Campeão",
    classe: "guerreiro",
    resumo: "",
    descricao: "",
    caracteristicas: daSubclasse.map((c) => c.id),
  };
  const todas = [...caracteristicas, ...daSubclasse];

  it("lista as da classe até o nível, na ordem", () => {
    const nivel2 = caracteristicasAteONivel(classe, 2, todas).map((c) => c.id);
    expect(nivel2).toEqual([
      "fighter-fighting-style",
      "fighter-second-wind",
      "fighter-weapon-mastery",
      "fighter-action-surge",
      "fighter-tactical-mind",
    ]);
  });

  it("troca os marcadores de subclasse pelas características da subclasse", () => {
    const comCampeao = caracteristicasAteONivel(classe, 20, todas, campeao);
    expect(comCampeao.filter((c) => c.subclasse === "champion").map((c) => c.nivel)).toEqual([
      3, 7, 10, 15, 18,
    ]);
    const semSubclasse = caracteristicasAteONivel(classe, 20, todas);
    expect(semSubclasse.some((c) => c.subclasse !== null)).toBe(false);
    expect(semSubclasse.length + 5).toBe(comCampeao.length);
  });
});

/* Ficha de todas as combinações do MVP contra uma conta feita à parte. */

const ATRIBUTOS_DE_TESTE: Record<Atributo, number> = {
  forca: 14,
  destreza: 15,
  constituicao: 13,
  inteligencia: 12,
  sabedoria: 10,
  carisma: 8,
};

const DADO: Record<IdDaClasse, number> = { guerreiro: 10, ladino: 8, clerigo: 8, mago: 6 };
const SALVAGUARDAS: Record<IdDaClasse, Atributo[]> = {
  guerreiro: ["forca", "constituicao"],
  ladino: ["destreza", "inteligencia"],
  clerigo: ["sabedoria", "carisma"],
  mago: ["inteligencia", "sabedoria"],
};
const PERICIAS_DO_ANTECEDENTE = {
  acolito: ["Intuição", "Religião"],
  criminoso: ["Furtividade", "Prestidigitação"],
  sabio: ["Arcanismo", "História"],
  soldado: ["Atletismo", "Intimidação"],
} as const;

describe("ficha de todas as combinações do MVP", () => {
  const calculos = criarCalculosDaFicha(rotulos);
  let combinacoes = 0;

  it("4 classes × 20 níveis × 9 raças × 4 antecedentes", () => {
    for (const classe of CLASSES)
      for (const nivel of NIVEIS)
        for (const raca of RACAS)
          for (const antecedente of ANTECEDENTES) {
            const personagem: Personagem = esquemaDePersonagem.parse({
              ...thorin,
              idDaClasse: classe,
              idDaRaca: raca,
              idDoAntecedente: antecedente,
              nivel,
              atributos: ATRIBUTOS_DE_TESTE,
              pericias: [],
            });
            const prof = 2 + Math.floor((nivel - 1) / 4);
            const mod = (a: Atributo) => Math.floor((ATRIBUTOS_DE_TESTE[a] - 10) / 2);
            const contexto = `${classe} ${String(nivel)} ${raca} ${antecedente}`;

            const dado = DADO[classe];
            const vida = dado + (dado / 2 + 1) * (nivel - 1) + mod("constituicao") * nivel;
            const vidaEsperada = vida + (raca === "anao" ? nivel : 0);
            expect(vidaMaxima({ raca, classe, nivel, constituicao: 13 }).total, contexto).toBe(
              vidaEsperada,
            );

            for (const atributo of Object.keys(ATRIBUTOS_DE_TESTE) as Atributo[]) {
              const proficiente =
                SALVAGUARDAS[classe].includes(atributo) ||
                (classe === "ladino" &&
                  nivel >= 15 &&
                  (atributo === "sabedoria" || atributo === "carisma"));
              const teste = calculos.testeDeResistencia(personagem, atributo);
              expect(teste.total, `${contexto} ${atributo}`).toBe(
                mod(atributo) + (proficiente ? prof : 0),
              );
            }

            const [periciaDoAntecedente] = PERICIAS_DO_ANTECEDENTE[antecedente];
            const pericia = calculos.periciaDoPersonagem(personagem, periciaDoAntecedente);
            expect(pericia.total, contexto).toBe(
              modificador(ATRIBUTOS_DE_TESTE[pericia.atributo]) + prof,
            );
            expect(pericia.proficiente).toBe(true);

            const passiva = calculos.percepcaoPassiva(personagem).total;
            expect(passiva, contexto).toBe(10 + mod("sabedoria"));

            const iniciativa = mod("destreza") + (antecedente === "criminoso" ? prof : 0);
            expect(calculos.iniciativa(personagem).total, contexto).toBe(iniciativa);

            expect(calculos.deslocamento(personagem).total).toBe(raca === "golias" ? 10.5 : 9);
            expect(classeDeArmadura(personagem, {}).total).toBe(10 + mod("destreza"));

            if (classe === "clerigo" || classe === "mago") {
              const atributo = classe === "clerigo" ? "sabedoria" : "inteligencia";
              expect(calculos.cdDeMagia(personagem, classe).total).toBe(8 + prof + mod(atributo));
              expect(calculos.ataqueDeMagia(personagem, classe).total).toBe(prof + mod(atributo));
            }
            combinacoes++;
          }
    expect(combinacoes).toBe(2880);
  });
});

describe("escolhas da ficha completa", () => {
  const calculos = criarCalculosDaFicha(rotulos);

  it("Especialização dobra a proficiência só em perícia proficiente", () => {
    const ladino: Personagem = {
      ...thorin,
      idDaClasse: "ladino",
      idDoAntecedente: "criminoso",
      nivel: 5,
      pericias: ["Acrobacia"],
      especializacoes: ["Acrobacia", "Furtividade", "Atletismo"],
    };
    const acrobacia = calculos.periciaDoPersonagem(ladino, "Acrobacia");
    expect(acrobacia.total).toBe(1 + 3 + 3);
    expect(acrobacia.partes.map((p) => p.chave)).toContain("especializacao");
    expect(calculos.periciaDoPersonagem(ladino, "Furtividade").total).toBe(1 + 3 + 3);
    expect(calculos.periciaDoPersonagem(ladino, "Atletismo").total).toBe(2);
  });

  it("perícia da raça conta como proficiente", () => {
    const elfo: Personagem = { ...thorin, idDaRaca: "elfo", periciasDaRaca: ["Intuição"] };
    const percepcao = calculos.periciaDoPersonagem(elfo, "Intuição");
    expect(percepcao.proficiente).toBe(true);
    expect(percepcao.partes.map((p) => p.chave)).toContain("proficienciaDaRaca");
  });

  it("Taumaturgo soma a Sabedoria, no mínimo +1, em Arcanismo e Religião", () => {
    const clerigo: Personagem = {
      ...thorin,
      idDaClasse: "clerigo",
      idDoAntecedente: "soldado",
      ordemDivina: "taumaturgo",
      atributos: { ...thorin.atributos, sabedoria: 16, inteligencia: 10 },
    };
    expect(calculos.periciaDoPersonagem(clerigo, "Religião").total).toBe(3);
    expect(calculos.periciaDoPersonagem(clerigo, "História").total).toBe(0);
    const fraco = { ...clerigo, atributos: { ...clerigo.atributos, sabedoria: 8 } };
    expect(calculos.periciaDoPersonagem(fraco, "Arcanismo").total).toBe(1);
    expect(
      calculos.periciaDoPersonagem({ ...clerigo, ordemDivina: "protetor" }, "Religião").total,
    ).toBe(0);
  });

  it("estilo Defesa soma 1 na CA só com armadura", () => {
    const guerreiro: Personagem = { ...thorin, estiloDeLuta: "defesa" };
    const cota = item({ id: "cota", tipo: "armadura", ca: 16, destrezaMaxima: 0 });
    expect(classeDeArmadura(guerreiro, { corpo: cota }).total).toBe(17);
    expect(classeDeArmadura(guerreiro, {}).total).toBe(11);
    expect(
      classeDeArmadura({ ...guerreiro, estiloDeLuta: "arquearia" }, { corpo: cota }).total,
    ).toBe(16);
  });

  it("elfo da floresta anda 10,5 m", () => {
    const elfo: Personagem = { ...thorin, idDaRaca: "elfo", linhagem: LINHAGEM_ELFO_DA_FLORESTA };
    expect(calculos.deslocamento(elfo).total).toBe(10.5);
    expect(calculos.deslocamento({ ...elfo, linhagem: LINHAGEM_DROW }).total).toBe(9);
  });
});
