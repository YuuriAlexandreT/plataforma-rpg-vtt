import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { criarApiDeTeste, criarNavegador, type ApiDeTeste } from "./teste/api.js";

let api: ApiDeTeste;
let mestre: ReturnType<typeof criarNavegador>;
let jogadora: ReturnType<typeof criarNavegador>;
let intrusa: ReturnType<typeof criarNavegador>;
let anonimo: ReturnType<typeof criarNavegador>;

// O primeiro código sai DRAGAO-42; o segundo sorteio repete, o terceiro sai GRIFO-07.
const sorteios = [0, 0.42, 0, 0.42, 1 / 16, 0.07];

beforeAll(async () => {
  api = criarApiDeTeste(sorteios);
  mestre = criarNavegador(api);
  jogadora = criarNavegador(api);
  intrusa = criarNavegador(api);
  anonimo = criarNavegador(api);
  await mestre("POST", "/contas", { nome: "Yuri", email: "mestre@exemplo.com", senha: "demo1234" });
  await jogadora("POST", "/contas", { nome: "Lira", email: "lira@exemplo.com", senha: "demo1234" });
  await intrusa("POST", "/contas", { nome: "Vex", email: "vex@exemplo.com", senha: "demo1234" });
});
afterAll(() => api.descartar());

async function criarCampanha(nome: string): Promise<string> {
  const resposta = await mestre("POST", "/campanhas", { nome, icone: "caido", cor: "ouro" });
  expect(resposta.status).toBe(201);
  return (resposta.corpo as { id: string }).id;
}

describe("campanhas", () => {
  it("exige sessão", async () => {
    expect(await anonimo("GET", "/campanhas")).toMatchObject({
      status: 401,
      corpo: { erro: "naoAutenticado" },
    });
  });

  it("cria e lista com o papel de quem vê", async () => {
    const id = await criarCampanha("A Cripta do Rei Esquecido");
    const lista = await mestre("GET", "/campanhas");
    expect(lista.status).toBe(200);
    expect(lista.corpo).toEqual([
      expect.objectContaining({
        id,
        nome: "A Cripta do Rei Esquecido",
        papel: "mestre",
        jogadores: 0,
      }),
    ]);
    expect(await mestre("GET", `/campanhas/${id}`)).toMatchObject({ status: 200, corpo: { id } });
  });

  it("isola campanhas: quem não participa recebe 404, sem saber que existe", async () => {
    const id = await criarCampanha("Segredo");
    expect(await intrusa("GET", "/campanhas")).toEqual({ status: 200, corpo: [] });
    for (const [metodo, caminho, corpo] of [
      ["GET", `/campanhas/${id}`],
      ["GET", `/campanhas/${id}/participantes`],
      ["PATCH", `/campanhas/${id}`, { nome: "Roubada" }],
      ["DELETE", `/campanhas/${id}`],
      ["POST", `/campanhas/${id}/convites`],
    ] as const) {
      expect(await intrusa(metodo, caminho, corpo)).toMatchObject({
        status: 404,
        corpo: { erro: "naoEncontrado" },
      });
    }
    expect(await intrusa("GET", "/campanhas/nao-existe")).toMatchObject({ status: 404 });
  });

  it("convite: o Mestre gera, a jogadora entra, a segunda vez avisa", async () => {
    const id = await criarCampanha("Sombras sobre Valdoria");
    const convite = await mestre("POST", `/campanhas/${id}/convites`);
    expect(convite).toMatchObject({
      status: 201,
      corpo: { codigo: "DRAGAO-42", campanhaId: id, papel: "jogador" },
    });
    expect((convite.corpo as { expiraEm: string }).expiraEm).toBe("2026-12-23T12:00:00.000Z");

    const entrada = await jogadora("POST", "/convites", { codigo: "dragao-42" });
    expect(entrada).toMatchObject({ status: 200, corpo: { id, papel: "jogador", jogadores: 1 } });
    expect(await jogadora("POST", "/convites", { codigo: "DRAGAO-42" })).toMatchObject({
      status: 409,
      corpo: { erro: "jaParticipa" },
    });
    expect(await jogadora("GET", `/campanhas/${id}/participantes`)).toEqual({
      status: 200,
      corpo: [
        expect.objectContaining({ nome: "Yuri", papel: "mestre" }),
        expect.objectContaining({ nome: "Lira", papel: "jogador" }),
      ],
    });
  });

  it("sorteia outro código quando o primeiro já existe", async () => {
    const id = await criarCampanha("Torre");
    const convite = await mestre("POST", `/campanhas/${id}/convites`);
    expect(convite).toMatchObject({ status: 201, corpo: { codigo: "GRIFO-07" } });
  });

  it("recusa código inválido, desconhecido ou vencido", async () => {
    expect(await jogadora("POST", "/convites", { codigo: "semhifen" })).toMatchObject({
      status: 400,
      corpo: { erro: "dadosInvalidos", campos: { codigo: "codigoInvalido" } },
    });
    expect(await jogadora("POST", "/convites", { codigo: "NADA-00" })).toMatchObject({
      status: 404,
      corpo: { erro: "codigoInvalido" },
    });
    api.relogio.agora = new Date("2026-12-24T12:00:00Z");
    expect(await intrusa("POST", "/convites", { codigo: "GRIFO-07" })).toMatchObject({
      status: 404,
      corpo: { erro: "codigoInvalido" },
    });
    api.relogio.agora = new Date("2026-12-16T12:00:00Z");
  });

  it("jogador não edita, não arquiva e não gera convite", async () => {
    const [campanha] = (await jogadora("GET", "/campanhas")).corpo as { id: string }[];
    const id = campanha?.id ?? "";
    for (const [metodo, caminho, corpo] of [
      ["PATCH", `/campanhas/${id}`, { nome: "Minha" }],
      ["DELETE", `/campanhas/${id}`],
      ["POST", `/campanhas/${id}/convites`],
    ] as const) {
      expect(await jogadora(metodo, caminho, corpo)).toMatchObject({
        status: 403,
        corpo: { erro: "semPermissao" },
      });
    }
  });

  it("o Mestre edita e arquiva; arquivada some", async () => {
    const id = await criarCampanha("Farol");
    expect(
      await mestre("PATCH", `/campanhas/${id}`, { proximaSessao: "2026-12-19T23:00:00.000Z" }),
    ).toMatchObject({ status: 200, corpo: { proximaSessao: "2026-12-19T23:00:00.000Z" } });
    expect(await mestre("PATCH", `/campanhas/${id}`, { cor: "roxo" })).toMatchObject({
      status: 400,
      corpo: { erro: "dadosInvalidos" },
    });
    expect(await mestre("DELETE", `/campanhas/${id}`)).toMatchObject({ status: 200, corpo: null });
    expect(await mestre("GET", `/campanhas/${id}`)).toMatchObject({ status: 404 });
  });

  it("erro inesperado vira 500 sem detalhes", async () => {
    const quebrada = criarApiDeTeste();
    const chamar = criarNavegador(quebrada);
    await chamar("POST", "/contas", { nome: "Yuri", email: "a@exemplo.com", senha: "demo1234" });
    await quebrada.banco.cliente.$executeRawUnsafe(
      `DROP TABLE "${quebrada.banco.esquema}"."campanhas" CASCADE`,
    );
    const resposta = await chamar("GET", "/campanhas");
    expect(resposta).toEqual({ status: 500, corpo: { erro: "interno" } });
    await quebrada.descartar();
  });
});
