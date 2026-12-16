import { describe, expect, expectTypeOf, it } from "vitest";
import {
  esquemaDeCampanha,
  esquemaDeCodigoDeConvite,
  esquemaDeConvite,
  esquemaDeEdicaoDeCampanha,
  esquemaDeEntradaPorConvite,
  esquemaDeNovaCampanha,
  esquemaDeParticipante,
  esquemaDePersonagem,
  type Campanha,
  type Personagem,
} from "./index.js";

const thorin = {
  id: "thorin",
  nome: "Thorin Martelo-Rubro",
  raca: "Anão",
  classe: "Guerreiro",
  nivel: 3,
  vidaAtual: 24,
  vidaMaxima: 31,
  icone: "escudo",
  idDaRaca: "anao",
  idDaClasse: "guerreiro",
  idDoAntecedente: "soldado",
  atributos: {
    forca: 15,
    destreza: 13,
    constituicao: 14,
    inteligencia: 8,
    sabedoria: 12,
    carisma: 10,
  },
  pericias: ["Percepção", "Sobrevivência"],
  equipamento: "pacote",
};

const campanha = {
  id: "sombras-de-valdoria",
  nome: "Sombras sobre Valdoria",
  papel: "jogador",
  jogadores: 4,
  proximaSessao: "2026-12-19T23:00:00.000Z",
  icone: "espada",
  cor: "vida",
  personagens: [thorin],
};

describe("personagem e campanha", () => {
  it("aceita o personagem da demonstração", () => {
    expect(esquemaDePersonagem.parse(thorin)).toEqual(thorin);
  });

  it("recusa nível, atributo ou classe fora do escopo", () => {
    expect(esquemaDePersonagem.safeParse({ ...thorin, nivel: 21 }).success).toBe(false);
    const completo = {
      ...thorin,
      nivel: 3,
      subclasse: "champion",
      estiloDeLuta: "defesa",
      especializacoes: [],
      periciasDaRaca: [],
    };
    expect(esquemaDePersonagem.parse(completo)).toEqual(completo);
    expect(esquemaDePersonagem.safeParse({ ...thorin, ordemDivina: "guerreiro" }).success).toBe(
      false,
    );
    expect(esquemaDePersonagem.safeParse({ ...thorin, idDaClasse: "bardo" }).success).toBe(false);
    expect(
      esquemaDePersonagem.safeParse({ ...thorin, atributos: { ...thorin.atributos, forca: 0 } })
        .success,
    ).toBe(false);
    const semCarisma: Partial<typeof thorin.atributos> = { ...thorin.atributos };
    delete semCarisma.carisma;
    expect(esquemaDePersonagem.safeParse({ ...thorin, atributos: semCarisma }).success).toBe(false);
  });

  it("lê a próxima sessão do JSON como data", () => {
    const lida = esquemaDeCampanha.parse(JSON.parse(JSON.stringify(campanha)));
    expect(lida.proximaSessao).toEqual(new Date("2026-12-19T23:00:00.000Z"));
    expect(esquemaDeCampanha.parse({ ...campanha, proximaSessao: null }).proximaSessao).toBeNull();
  });

  it("ida e volta pelo JSON preserva a campanha", () => {
    const lida = esquemaDeCampanha.parse(campanha);
    expect(esquemaDeCampanha.parse(JSON.parse(JSON.stringify(lida)))).toEqual(lida);
  });

  it("recusa papel ou cor desconhecidos", () => {
    expect(esquemaDeCampanha.safeParse({ ...campanha, papel: "dono" }).success).toBe(false);
    expect(esquemaDeCampanha.safeParse({ ...campanha, cor: "roxo" }).success).toBe(false);
  });

  it("o tipo do ícone é parâmetro", () => {
    expectTypeOf<Personagem<"escudo">["icone"]>().toEqualTypeOf<"escudo">();
    expectTypeOf<Campanha<"espada">["personagens"][number]["icone"]>().toEqualTypeOf<"espada">();
    expectTypeOf<Campanha["proximaSessao"]>().toEqualTypeOf<Date | null>();
  });
});

describe("comandos de campanha", () => {
  it("valida nova campanha e edição parcial", () => {
    expect(
      esquemaDeNovaCampanha.parse({ nome: " Cripta ", icone: "caido", cor: "ouro" }).nome,
    ).toBe("Cripta");
    expect(
      esquemaDeNovaCampanha.safeParse({ nome: "", icone: "caido", cor: "ouro" }).error?.issues[0]
        ?.message,
    ).toBe("obrigatorio");
    expect(
      esquemaDeNovaCampanha.safeParse({ nome: "x".repeat(81), icone: "caido", cor: "ouro" }).error
        ?.issues[0]?.message,
    ).toBe("nomeLongo");
    expect(esquemaDeEdicaoDeCampanha.parse({})).toEqual({});
    expect(esquemaDeEdicaoDeCampanha.parse({ proximaSessao: null })).toEqual({
      proximaSessao: null,
    });
  });

  it("normaliza o código de convite", () => {
    expect(esquemaDeCodigoDeConvite.parse(" dragao-42 ")).toBe("DRAGAO-42");
    expect(esquemaDeEntradaPorConvite.parse({ codigo: "torre-7a" })).toEqual({
      codigo: "TORRE-7A",
    });
    expect(esquemaDeCodigoDeConvite.safeParse("dragao42").error?.issues[0]?.message).toBe(
      "codigoInvalido",
    );
    expect(esquemaDeCodigoDeConvite.safeParse("  ").error?.issues[0]?.message).toBe("obrigatorio");
  });

  it("valida convite e participante", () => {
    const convite = esquemaDeConvite.parse({
      codigo: "DRAGAO-42",
      campanhaId: "cripta-do-rei",
      papel: "jogador",
      expiraEm: "2026-12-22T00:00:00.000Z",
    });
    expect(convite.expiraEm).toBeInstanceOf(Date);
    expect(
      esquemaDeParticipante.safeParse({ contaId: "c1", nome: "Yuri", papel: "mestre" }).success,
    ).toBe(true);
    expect(
      esquemaDeParticipante.safeParse({ contaId: "", nome: "Yuri", papel: "mestre" }).success,
    ).toBe(false);
  });
});
