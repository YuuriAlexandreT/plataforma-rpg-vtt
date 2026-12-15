import { describe, expect, it } from "vitest";
import {
  errosPorCampo,
  esquemaDeCadastro,
  esquemaDeEntrada,
  esquemaDeRecuperacao,
} from "./esquemas.ts";

describe("esquemaDeEntrada", () => {
  it("aceita e-mail e senha preenchidos", () => {
    expect(
      errosPorCampo(esquemaDeEntrada.safeParse({ email: " ana@exemplo.com ", senha: "x" })),
    ).toEqual({});
  });

  it("pede os campos vazios e recusa e-mail inválido", () => {
    expect(errosPorCampo(esquemaDeEntrada.safeParse({ email: "", senha: "" }))).toEqual({
      email: "obrigatorio",
      senha: "obrigatorio",
    });
    expect(errosPorCampo(esquemaDeEntrada.safeParse({ email: "ana", senha: "x" }))).toEqual({
      email: "emailInvalido",
    });
  });
});

describe("esquemaDeCadastro", () => {
  const valido = {
    nome: "Ana",
    email: "ana@exemplo.com",
    senha: "12345678",
    confirmacao: "12345678",
  };

  it("aceita um cadastro completo", () => {
    expect(errosPorCampo(esquemaDeCadastro.safeParse(valido))).toEqual({});
  });

  it.each([
    [{ nome: "A" }, { nome: "nomeCurto" }],
    [{ senha: "curta", confirmacao: "curta" }, { senha: "senhaCurta" }],
    [{ confirmacao: "87654321" }, { confirmacao: "senhasDiferentes" }],
    [{ nome: "  " }, { nome: "obrigatorio" }],
  ])("com %o mostra %o", (mudanca, esperado) => {
    expect(errosPorCampo(esquemaDeCadastro.safeParse({ ...valido, ...mudanca }))).toEqual(esperado);
  });
});

describe("esquemaDeRecuperacao", () => {
  it("só precisa do e-mail", () => {
    expect(errosPorCampo(esquemaDeRecuperacao.safeParse({ email: "ana@exemplo.com" }))).toEqual({});
  });
});
