import { describe, expect, it } from "vitest";
import { lerConfiguracao } from "./configuracao.js";

const segredo = "x".repeat(32);

describe("configuração", () => {
  it("usa os padrões de desenvolvimento", () => {
    expect(lerConfiguracao({ DATABASE_URL: "postgresql://a", SEGREDO_DA_SESSAO: segredo })).toEqual(
      {
        urlDoBanco: "postgresql://a",
        segredo,
        urlDaApi: "http://localhost:3000",
        urlDoWeb: "http://localhost:5173",
        porta: 3000,
        producao: false,
      },
    );
  });

  it("lê produção e porta", () => {
    const lida = lerConfiguracao({
      DATABASE_URL: "postgresql://a",
      SEGREDO_DA_SESSAO: segredo,
      PORTA: "8080",
      NODE_ENV: "production",
    });
    expect(lida).toMatchObject({ porta: 8080, producao: true });
  });

  it("diz o que falta", () => {
    expect(() => lerConfiguracao({ SEGREDO_DA_SESSAO: "curto" })).toThrow(
      /DATABASE_URL, SEGREDO_DA_SESSAO/,
    );
  });
});
