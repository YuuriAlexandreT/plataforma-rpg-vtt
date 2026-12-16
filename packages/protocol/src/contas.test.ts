import { describe, expect, it } from "vitest";
import {
  ERROS_DE_VALIDACAO,
  esquemaDeCadastro,
  esquemaDeConta,
  esquemaDeEntrada,
  esquemaDeNovaSenha,
  esquemaDePedidoDeRecuperacao,
  esquemaDeRenomeacao,
} from "./index.js";

function primeiroErro(resultado: { success: boolean; error?: { issues: { message: string }[] } }) {
  return resultado.error?.issues[0]?.message;
}

describe("esquemas de conta", () => {
  it("aceita um cadastro válido e normaliza o e-mail", () => {
    const cadastro = esquemaDeCadastro.parse({
      nome: "  Yuri  ",
      email: " Mestre@Exemplo.com ",
      senha: "demo1234",
    });
    expect(cadastro).toEqual({ nome: "Yuri", email: "mestre@exemplo.com", senha: "demo1234" });
  });

  it("recusa cadastro com chaves de tradução como mensagem", () => {
    expect(
      primeiroErro(esquemaDeCadastro.safeParse({ nome: "Y", email: "a@b.co", senha: "demo1234" })),
    ).toBe("nomeCurto");
    expect(
      primeiroErro(
        esquemaDeCadastro.safeParse({ nome: "Yuri", email: "nao-e-email", senha: "demo1234" }),
      ),
    ).toBe("emailInvalido");
    expect(
      primeiroErro(esquemaDeCadastro.safeParse({ nome: "Yuri", email: "a@b.co", senha: "curta" })),
    ).toBe("senhaCurta");
    expect(
      primeiroErro(
        esquemaDeCadastro.safeParse({ nome: "Yuri", email: "a@b.co", senha: "x".repeat(129) }),
      ),
    ).toBe("senhaLonga");
    expect(
      primeiroErro(
        esquemaDeCadastro.safeParse({ nome: "Y".repeat(61), email: "a@b.co", senha: "demo1234" }),
      ),
    ).toBe("nomeLongo");
    expect(
      primeiroErro(esquemaDeCadastro.safeParse({ nome: "", email: "a@b.co", senha: "demo1234" })),
    ).toBe("obrigatorio");
  });

  it("só usa mensagens da lista de erros de validação", () => {
    const entradas = [
      esquemaDeCadastro.safeParse({ nome: "", email: "", senha: "" }),
      esquemaDeEntrada.safeParse({ email: "x", senha: "" }),
      esquemaDeNovaSenha.safeParse({ token: "", senha: "1" }),
    ];
    for (const resultado of entradas) {
      for (const problema of resultado.error?.issues ?? []) {
        expect(ERROS_DE_VALIDACAO).toContain(problema.message);
      }
    }
  });

  it("na entrada, não cobra tamanho mínimo da senha", () => {
    expect(esquemaDeEntrada.safeParse({ email: "a@b.co", senha: "123" }).success).toBe(true);
    expect(primeiroErro(esquemaDeEntrada.safeParse({ email: "a@b.co", senha: "" }))).toBe(
      "obrigatorio",
    );
  });

  it("valida recuperação, nova senha e renomeação", () => {
    expect(esquemaDePedidoDeRecuperacao.safeParse({ email: "a@b.co" }).success).toBe(true);
    expect(esquemaDeNovaSenha.safeParse({ token: "abc", senha: "demo1234" }).success).toBe(true);
    expect(esquemaDeNovaSenha.safeParse({ token: "", senha: "demo1234" }).success).toBe(false);
    expect(esquemaDeRenomeacao.parse({ nome: " Lira " })).toEqual({ nome: "Lira" });
  });

  it("a conta devolvida nunca carrega a senha", () => {
    const conta = esquemaDeConta.parse({
      id: "c1",
      nome: "Yuri",
      email: "a@b.co",
      senha: "segredo",
    });
    expect(conta).toEqual({ id: "c1", nome: "Yuri", email: "a@b.co" });
    expect(esquemaDeConta.safeParse({ id: "", nome: "Yuri", email: "a@b.co" }).success).toBe(false);
  });
});
