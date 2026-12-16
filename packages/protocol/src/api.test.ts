import { describe, expect, expectTypeOf, it } from "vitest";
import {
  CONTRATO_DA_API,
  ERROS_DA_API,
  esquemaDeErroDaApi,
  type EntradaDe,
  type SaidaDe,
} from "./index.js";

describe("contrato da API", () => {
  const operacoes = Object.entries(CONTRATO_DA_API);

  it("não repete método e caminho", () => {
    const chaves = operacoes.map(([, op]) => `${op.metodo} ${op.caminho}`);
    expect(new Set(chaves).size).toBe(chaves.length);
  });

  it("todo caminho começa com barra e usa parâmetros no formato :nome", () => {
    for (const [, op] of operacoes) {
      expect(op.caminho).toMatch(/^(\/([a-z-]+|:[a-z]+))+$/);
    }
  });

  it("só cadastro, entrada e recuperação dispensam sessão", () => {
    const abertas = operacoes.filter(([, op]) => !op.autenticada).map(([nome]) => nome);
    expect(abertas.sort()).toEqual(["cadastrar", "definirNovaSenha", "entrar", "pedirRecuperacao"]);
  });

  it("operações sem corpo recusam campos sobrando", () => {
    expect(CONTRATO_DA_API.sair.entrada.safeParse({}).success).toBe(true);
    expect(CONTRATO_DA_API.sair.entrada.safeParse({ extra: 1 }).success).toBe(false);
    expect(CONTRATO_DA_API.sair.saida.safeParse(null).success).toBe(true);
  });

  it("valida a resposta de erro", () => {
    expect(ERROS_DA_API).toContain("semPermissao");
    expect(
      esquemaDeErroDaApi.parse({ erro: "dadosInvalidos", campos: { email: "emailInvalido" } }),
    ).toEqual({
      erro: "dadosInvalidos",
      campos: { email: "emailInvalido" },
    });
    expect(esquemaDeErroDaApi.safeParse({ erro: "desconhecido" }).success).toBe(false);
  });

  it("deriva os tipos de entrada e saída", () => {
    expectTypeOf<EntradaDe<"entrar">>().toEqualTypeOf<{ email: string; senha: string }>();
    expectTypeOf<SaidaDe<"listarCampanhas">[number]["cor"]>().toEqualTypeOf<
      "vida" | "magia" | "cura" | "ouro"
    >();
    expectTypeOf<SaidaDe<"sair">>().toEqualTypeOf<null>();
  });
});
