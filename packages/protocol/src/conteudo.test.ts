import { describe, expect, expectTypeOf, it } from "vitest";
import {
  ATRIBUICAO_DO_SRD,
  ESQUEMAS_DE_CONTEUDO,
  TIPOS_DE_CONTEUDO,
  esquemaDeAntecedenteDoSrd,
  esquemaDeClasseDoSrd,
  esquemaDeCriaturaDoSrd,
  esquemaDeEquipamentoDoSrd,
  esquemaDeMagiaDoSrd,
  esquemaDeRacaDoSrd,
  type Escola,
  type RegistroDe,
} from "./index.js";

const magia = {
  id: "acid-arrow",
  idDoSrd: "acid-arrow",
  nome: "Flecha Ácida",
  circulo: 2,
  escola: "evocacao",
  tempo: "Ação",
  alcance: "27 metros",
  componentes: ["V", "S", "M"],
  material: "folha de ruibarbo em pó",
  duracao: "Instantânea",
  concentracao: false,
  ritual: false,
  classes: ["mago"],
  descricao: "Uma flecha verde cintilante voa até um alvo.",
  emCirculosMaiores: "O dano aumenta em 1d4 para cada círculo acima do 2º.",
};

const espadaLonga = {
  id: "longsword",
  idDoSrd: "longsword",
  nome: "Espada Longa",
  categorias: ["Armas Marciais Corpo a Corpo"],
  custo: { quantidade: 15, moeda: "po" },
  peso: 1.5,
  descricao: "",
  arma: {
    dano: "1d8",
    tipoDeDano: "Cortante",
    danoComDuasMaos: "1d10",
    propriedades: ["Versátil"],
    maestria: "Drenar",
    alcance: null,
  },
  armadura: null,
};

describe("conteúdo do SRD", () => {
  it("tem um esquema para cada tipo", () => {
    expect(Object.keys(ESQUEMAS_DE_CONTEUDO).sort()).toEqual([...TIPOS_DE_CONTEUDO].sort());
  });

  it("valida magia e recusa círculo ou classe fora do escopo", () => {
    expect(esquemaDeMagiaDoSrd.parse(magia)).toEqual(magia);
    expect(esquemaDeMagiaDoSrd.safeParse({ ...magia, circulo: 10 }).success).toBe(false);
    expect(esquemaDeMagiaDoSrd.safeParse({ ...magia, classes: ["bardo"] }).success).toBe(false);
    expect(esquemaDeMagiaDoSrd.safeParse({ ...magia, componentes: [] }).success).toBe(false);
  });

  it("valida arma e armadura, e recusa notação de dados inválida", () => {
    expect(esquemaDeEquipamentoDoSrd.parse(espadaLonga)).toEqual(espadaLonga);
    expect(
      esquemaDeEquipamentoDoSrd.safeParse({
        ...espadaLonga,
        arma: { ...espadaLonga.arma, dano: "d8" },
      }).success,
    ).toBe(false);
    expect(
      esquemaDeEquipamentoDoSrd.safeParse({
        ...espadaLonga,
        arma: { ...espadaLonga.arma, dano: "1" },
      }).success,
    ).toBe(true);
    const cota = {
      ...espadaLonga,
      id: "chain-mail",
      arma: null,
      armadura: {
        ca: 16,
        somaDestreza: false,
        destrezaMaxima: 0,
        forcaMinima: 13,
        desvantagemEmFurtividade: true,
      },
    };
    expect(esquemaDeEquipamentoDoSrd.safeParse(cota).success).toBe(true);
  });

  it("raça, classe e antecedente usam os identificadores do MVP", () => {
    const raca = {
      id: "anao",
      idDoSrd: "dwarf",
      nome: "Anão",
      tipo: "Humanoide",
      tamanhos: ["medio"],
      deslocamento: 9,
      tracos: [{ nome: "Visão no Escuro", descricao: "Você enxerga no escuro." }],
      linhagens: [],
    };
    expect(esquemaDeRacaDoSrd.safeParse(raca).success).toBe(true);
    expect(esquemaDeRacaDoSrd.safeParse({ ...raca, id: "dwarf" }).success).toBe(false);

    const niveis = Array.from({ length: 20 }, (_, i) => ({ nivel: i + 1, caracteristicas: [] }));
    const classe = {
      id: "mago",
      idDoSrd: "wizard",
      nome: "Mago",
      dadoDeVida: 6,
      atributoPrincipal: ["inteligencia"],
      salvaguardas: ["inteligencia", "sabedoria"],
      proficiencias: [],
      pericias: { escolha: 2, opcoes: ["Arcanismo", "História"] },
      conjuracao: "inteligencia",
      subclasses: ["evoker"],
      niveis,
    };
    expect(esquemaDeClasseDoSrd.safeParse(classe).success).toBe(true);
    expect(esquemaDeClasseDoSrd.safeParse({ ...classe, dadoDeVida: 7 }).success).toBe(false);
    expect(esquemaDeClasseDoSrd.safeParse({ ...classe, niveis: niveis.slice(1) }).success).toBe(
      false,
    );

    const antecedente = {
      id: "sabio",
      idDoSrd: "sage",
      nome: "Sábio",
      atributos: ["constituicao", "inteligencia", "sabedoria"],
      talento: "Iniciado em Magia (Mago)",
      pericias: ["Arcanismo", "História"],
      ferramenta: "Suprimentos de Calígrafo",
      equipamento: "Escolha A ou B",
    };
    expect(esquemaDeAntecedenteDoSrd.safeParse(antecedente).success).toBe(true);
    expect(
      esquemaDeAntecedenteDoSrd.safeParse({ ...antecedente, pericias: ["Arcanismo"] }).success,
    ).toBe(false);
  });

  it("valida criatura com nível de desafio fracionário", () => {
    const goblin = {
      id: "goblin-warrior",
      idDoSrd: "goblin-warrior",
      nome: "Guerreiro Goblin",
      tamanho: "Pequeno",
      tipo: "feérico",
      alinhamento: "caótico e neutro",
      ca: 15,
      pv: 10,
      dadosDeVida: "3d6",
      deslocamento: { andar: "9 metros" },
      atributos: {
        forca: 8,
        destreza: 15,
        constituicao: 10,
        inteligencia: 10,
        sabedoria: 8,
        carisma: 8,
      },
      nd: 0.25,
      xp: 50,
      sentidos: "Visão no Escuro 18 metros; Percepção Passiva 9",
      idiomas: "Comum, Goblin",
      habilidades: [],
      acoes: [{ nome: "Cimitarra", descricao: "Ataque corpo a corpo." }],
      acoesBonus: [],
      reacoes: [],
      acoesLendarias: [],
    };
    expect(esquemaDeCriaturaDoSrd.safeParse(goblin).success).toBe(true);
    expect(esquemaDeCriaturaDoSrd.safeParse({ ...goblin, pv: 0 }).success).toBe(false);
  });

  it("os tipos saem dos esquemas", () => {
    expectTypeOf<RegistroDe<"magias">["circulo"]>().toEqualTypeOf<number>();
    expectTypeOf<Escola>().toEqualTypeOf<
      | "abjuracao"
      | "adivinhacao"
      | "conjuracao"
      | "encantamento"
      | "evocacao"
      | "ilusao"
      | "necromancia"
      | "transmutacao"
    >();
  });

  it("traz a atribuição da licença", () => {
    expect(ATRIBUICAO_DO_SRD).toContain("Creative Commons Attribution 4.0");
    expect(ATRIBUICAO_DO_SRD).toContain("5.2.1");
    expect(ATRIBUICAO_DO_SRD).toContain("https://www.dndbeyond.com/srd");
  });
});
