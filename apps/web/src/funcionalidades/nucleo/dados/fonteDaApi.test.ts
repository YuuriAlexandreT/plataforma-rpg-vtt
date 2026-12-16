import { describe, expect, it } from "vitest";
import { criarApiFalsa } from "../../../teste/apiFalsa.ts";
import { criarFonteDaApi } from "./fonteDaApi.ts";
import { FalhaDaApi } from "./http.ts";
import { FalhaDeConta } from "./tipos.ts";

const conta = { id: "c1", nome: "Yuri", email: "mestre@exemplo.com" };
const campanha = {
  id: "cripta",
  nome: "A Cripta do Rei Esquecido",
  papel: "mestre",
  jogadores: 3,
  proximaSessao: "2026-12-21T22:30:00.000Z",
  icone: "caido",
  cor: "ouro",
  personagens: [],
};

describe("fonte de dados da API", () => {
  it("entra mandando o corpo do contrato e devolve a conta", async () => {
    const api = criarApiFalsa({ "POST /sessao": () => ({ corpo: conta }) });
    const fonte = criarFonteDaApi({ base: "/api", buscar: api.buscar });
    expect(await fonte.contas.entrar("mestre@exemplo.com", "demo1234")).toEqual(conta);
    expect(api.chamadas).toEqual([
      {
        metodo: "POST",
        caminho: "/sessao",
        corpo: { email: "mestre@exemplo.com", senha: "demo1234" },
      },
    ]);
  });

  it("traduz erros de conta para FalhaDeConta", async () => {
    const api = criarApiFalsa({
      "POST /sessao": () => ({ status: 401, corpo: { erro: "credenciais" } }),
      "POST /contas": () => ({ status: 409, corpo: { erro: "emailEmUso" } }),
      "POST /recuperacao/nova-senha": () => ({ status: 400, corpo: { erro: "tokenInvalido" } }),
    });
    const fonte = criarFonteDaApi({ base: "/api", buscar: api.buscar });
    await expect(fonte.contas.entrar("a@b.co", "x")).rejects.toEqual(
      new FalhaDeConta("credenciais"),
    );
    await expect(fonte.contas.cadastrar("Ana", "a@b.co", "demo1234")).rejects.toEqual(
      new FalhaDeConta("emailEmUso"),
    );
    await expect(fonte.contas.definirNovaSenha("t", "demo1234")).rejects.toEqual(
      new FalhaDeConta("tokenInvalido"),
    );
  });

  it("outros erros seguem como FalhaDaApi; resposta sem formato vira interno", async () => {
    const api = criarApiFalsa({
      "PATCH /contas/eu": () => ({ status: 500, corpo: { erro: "interno" } }),
      "POST /recuperacao": () => ({ status: 502, corpo: "Bad Gateway" }),
    });
    const fonte = criarFonteDaApi({ base: "/api", buscar: api.buscar });
    await expect(fonte.contas.renomear("Ana")).rejects.toBeInstanceOf(FalhaDaApi);
    await expect(fonte.contas.pedirRecuperacao("a@b.co")).rejects.toMatchObject({
      status: 502,
      erro: "interno",
    });
  });

  it("sem sessão, contaAtual devolve null; sair chama DELETE", async () => {
    const api = criarApiFalsa({
      "GET /sessao": () => ({ status: 401, corpo: { erro: "naoAutenticado" } }),
      "DELETE /sessao": () => ({ corpo: null }),
    });
    const fonte = criarFonteDaApi({ base: "/api", buscar: api.buscar });
    expect(await fonte.contas.contaAtual()).toBeNull();
    await fonte.contas.sair();
    expect(api.chamadas.at(-1)).toEqual({ metodo: "DELETE", caminho: "/sessao", corpo: undefined });
  });

  it("converte campanhas: data, ícone conhecido e ícone desconhecido", async () => {
    const api = criarApiFalsa({
      "GET /campanhas": () => ({
        corpo: [campanha, { ...campanha, id: "x", icone: "nao-existe" }],
      }),
    });
    const fonte = criarFonteDaApi({ base: "/api", buscar: api.buscar });
    const [cripta, outra] = await fonte.campanhas.listar();
    expect(cripta).toMatchObject({
      icone: "caido",
      proximaSessao: new Date("2026-12-21T22:30:00.000Z"),
    });
    expect(outra?.icone).toBe("espada");
  });

  it("busca por id no caminho e devolve null quando não acha", async () => {
    const api = criarApiFalsa({ "GET /campanhas/cripta": () => ({ corpo: campanha }) });
    const fonte = criarFonteDaApi({ base: "/api", buscar: api.buscar });
    expect((await fonte.campanhas.buscar("cripta"))?.nome).toBe("A Cripta do Rei Esquecido");
    expect(await fonte.campanhas.buscar("outra")).toBeNull();
  });

  it("convite: campanha, já participa, código inválido", async () => {
    let resposta = { status: 200, corpo: campanha as unknown };
    const api = criarApiFalsa({ "POST /convites": () => resposta });
    const fonte = criarFonteDaApi({ base: "/api", buscar: api.buscar });
    expect(await fonte.campanhas.entrarPorConvite("dragao-42")).toMatchObject({
      campanha: { id: "cripta" },
    });
    resposta = { status: 409, corpo: { erro: "jaParticipa" } };
    expect(await fonte.campanhas.entrarPorConvite("DRAGAO-42")).toEqual({ erro: "jaParticipa" });
    resposta = {
      status: 400,
      corpo: { erro: "dadosInvalidos", campos: { codigo: "codigoInvalido" } },
    };
    expect(await fonte.campanhas.entrarPorConvite("x")).toEqual({ erro: "codigoInvalido" });
    resposta = { status: 500, corpo: { erro: "interno" } };
    await expect(fonte.campanhas.entrarPorConvite("DRAGAO-42")).rejects.toBeInstanceOf(FalhaDaApi);
  });

  it("só tem conta de teste quando pedida", () => {
    expect(criarFonteDaApi({ base: "/api" }).contaDeTeste).toBeUndefined();
    const contaDeTeste = { email: "mestre@exemplo.com", senha: "demo1234" };
    expect(criarFonteDaApi({ base: "/api", contaDeTeste }).contaDeTeste).toEqual(contaDeTeste);
  });
});
