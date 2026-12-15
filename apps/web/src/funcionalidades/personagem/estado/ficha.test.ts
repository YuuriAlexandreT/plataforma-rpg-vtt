import { describe, expect, it } from "vitest";
import { useCampanhasDemo, type PersonagemDemo } from "../../nucleo/demo/campanhas.ts";
import type { Rascunho } from "./criacao.ts";
import {
  bonusDeProficiencia,
  classeDeArmadura,
  deslocamento,
  iniciativa,
  montarPersonagem,
  percepcaoPassiva,
  periciaDoPersonagem,
  testeDeResistencia,
  vidaMaxima,
} from "./ficha.ts";
import { inventarioInicial, type ItemDemo } from "../../inventario/index.ts";

function item(nome: string): ItemDemo {
  return {
    id: nome,
    nome,
    icone: "manto",
    raridade: "incomum",
    tipo: "capa",
    peso: 0,
    descricao: "",
  };
}

function personagemDeExemplo(id: string): PersonagemDemo {
  const personagem = useCampanhasDemo
    .getState()
    .campanhas.flatMap((campanha) => campanha.personagens)
    .find((item) => item.id === id);
  if (personagem === undefined) throw new Error(`sem o personagem ${id}`);
  return personagem;
}

const thorin = personagemDeExemplo("thorin");
const lira = personagemDeExemplo("lira");

describe("bônus de proficiência", () => {
  it.each([
    [1, 2],
    [4, 2],
    [5, 3],
    [9, 4],
    [13, 5],
    [17, 6],
    [20, 6],
  ])("nível %i dá +%i", (nivel, bonus) => {
    expect(bonusDeProficiencia(nivel)).toBe(bonus);
  });
});

describe("vida máxima", () => {
  it("Thorin, anão guerreiro de nível 3: 10 + 2×6 + CON 2×3 + Robustez anã 3 = 31", () => {
    const vida = vidaMaxima({ raca: "anao", classe: "guerreiro", nivel: 3, constituicao: 14 });
    expect(vida.total).toBe(31);
    expect(vida.total).toBe(thorin.vidaMaxima);
    expect(vida.partes.map((parte) => [parte.chave, parte.valor])).toEqual([
      ["dadoNoNivel1", 10],
      ["mediaDosNiveis", 12],
      ["constituicao", 6],
      ["robustezAna", 3],
    ]);
  });

  it("nunca fica abaixo de 1", () => {
    expect(vidaMaxima({ raca: "elfo", classe: "mago", nivel: 1, constituicao: 1 }).total).toBe(1);
  });
});

describe("classe de armadura", () => {
  // Um personagem novo usa o pacote inicial da classe.
  const novo = (mudancas: Partial<PersonagemDemo>): PersonagemDemo => ({
    ...thorin,
    id: "novo",
    ...mudancas,
  });
  const caDe = (personagem: PersonagemDemo) =>
    classeDeArmadura(personagem, inventarioInicial(personagem).equipados);

  it("cota de malha não soma Destreza", () => {
    expect(caDe(thorin).total).toBe(16);
  });

  it("sem armadura é 10 + Destreza", () => {
    expect(caDe(lira).total).toBe(12);
    expect(caDe(novo({ equipamento: "ouro" })).total).toBe(11);
  });

  it("couro soma a Destreza inteira", () => {
    const ladino = novo({ idDaClasse: "ladino", atributos: { ...thorin.atributos, destreza: 18 } });
    expect(caDe(ladino).total).toBe(15);
  });

  it("camisão de malha soma até +2 de Destreza, e o escudo mais 2", () => {
    const agil = novo({ idDaClasse: "clerigo", atributos: { ...thorin.atributos, destreza: 18 } });
    expect(caDe(agil).total).toBe(17);
    const desajeitado = novo({
      idDaClasse: "clerigo",
      atributos: { ...thorin.atributos, destreza: 8 },
    });
    expect(caDe(desajeitado).total).toBe(14);
  });

  it("itens mágicos equipados somam e aparecem na conta", () => {
    const equipados = {
      ...inventarioInicial(thorin).equipados,
      capa: { ...item("Manto de proteção"), ca: 1 },
    };
    const ca = classeDeArmadura(thorin, equipados);
    expect(ca.total).toBe(17);
    expect(ca.partes.at(-1)).toMatchObject({
      chave: "itemMagico",
      params: { nome: "Manto de proteção" },
    });
  });
});

describe("iniciativa e deslocamento", () => {
  it("iniciativa é a Destreza, e o talento Alerta soma a proficiência", () => {
    expect(iniciativa(thorin).total).toBe(1);
    const criminoso = { ...thorin, idDoAntecedente: "criminoso" as const };
    expect(iniciativa(criminoso).total).toBe(3);
    expect(iniciativa(criminoso).partes.map((parte) => parte.chave)).toEqual([
      "atributo",
      "talentoAlerta",
    ]);
  });

  it("anda 9 m, e o golias 10,5 m", () => {
    expect(deslocamento(thorin).total).toBe(9);
    expect(deslocamento({ ...thorin, idDaRaca: "golias" }).total).toBe(10.5);
  });
});

describe("testes de resistência e perícias", () => {
  it("o guerreiro é proficiente em Força e Constituição", () => {
    expect(testeDeResistencia(thorin, "forca")).toMatchObject({ total: 4, proficiente: true });
    expect(testeDeResistencia(thorin, "destreza")).toMatchObject({ total: 1, proficiente: false });
  });

  it("diz se a proficiência na perícia vem da classe ou do antecedente", () => {
    const atletismo = periciaDoPersonagem(thorin, "Atletismo");
    expect(atletismo).toMatchObject({ total: 4, proficiente: true, atributo: "forca" });
    expect(atletismo.partes[1]).toMatchObject({
      chave: "proficienciaDoAntecedente",
      params: { antecedente: "Soldado" },
    });
    expect(periciaDoPersonagem(thorin, "Percepção").partes[1]).toMatchObject({
      chave: "proficienciaDaClasse",
      params: { classe: "Guerreiro" },
    });
    expect(periciaDoPersonagem(thorin, "Arcanismo")).toMatchObject({
      total: -1,
      proficiente: false,
    });
  });

  it("percepção passiva é 10 + Percepção", () => {
    expect(percepcaoPassiva(thorin).total).toBe(13);
    expect(percepcaoPassiva(lira).total).toBe(11);
  });
});

describe("montarPersonagem", () => {
  const completo: Rascunho = {
    campanhaId: "farol-de-brumaclara",
    raca: "golias",
    classe: "clerigo",
    antecedente: "acolito",
    atributos: {
      sabedoria: 15,
      constituicao: 14,
      forca: 13,
      carisma: 12,
      inteligencia: 10,
      destreza: 8,
    },
    pericias: ["Medicina", "Persuasão"],
    equipamento: "pacote",
    nome: "  Kaya  ",
    aparencia: "",
    historia: "",
  };

  it("guarda as escolhas para a ficha", () => {
    expect(montarPersonagem(completo, "kaya")).toMatchObject({
      id: "kaya",
      nome: "Kaya",
      raca: "Golias",
      classe: "Clérigo",
      nivel: 1,
      vidaMaxima: 10,
      idDaRaca: "golias",
      idDaClasse: "clerigo",
      idDoAntecedente: "acolito",
      pericias: ["Medicina", "Persuasão"],
      equipamento: "pacote",
    });
  });

  it("não monta com o rascunho incompleto", () => {
    expect(montarPersonagem({ ...completo, nome: "K" }, "kaya")).toBeNull();
  });
});
