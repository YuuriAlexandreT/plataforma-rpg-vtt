import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { criarBancoDeTeste, type BancoDeTeste } from "../teste/index.js";
import { criarRepositorioDeCampanhas, type RepositorioDeCampanhas } from "./campanhas.js";
import { criarRepositorioDeConvites, type RepositorioDeConvites } from "./convites.js";

let banco: BancoDeTeste;
let campanhas: RepositorioDeCampanhas;
let convites: RepositorioDeConvites;

const agora = new Date("2026-12-16T12:00:00Z");
const amanha = new Date("2026-12-17T12:00:00Z");

beforeAll(async () => {
  banco = criarBancoDeTeste();
  campanhas = criarRepositorioDeCampanhas(banco.cliente);
  convites = criarRepositorioDeConvites(banco.cliente);
  await banco.cliente.usuario.createMany({
    data: [
      { id: "mestre", nome: "Yuri", email: "mestre@exemplo.com" },
      { id: "jogadora", nome: "Lira", email: "lira@exemplo.com" },
      { id: "intrusa", nome: "Vex", email: "vex@exemplo.com" },
    ],
  });
}, 60_000);

afterAll(() => banco.descartar());

describe("repositório de campanhas", () => {
  it("cria com quem criou como Mestre", async () => {
    const campanha = await campanhas.criar("mestre", {
      nome: " Cripta ",
      icone: "caido",
      cor: "ouro",
    });
    expect(campanha).toMatchObject({
      nome: "Cripta",
      papel: "mestre",
      jogadores: 0,
      personagens: [],
    });
    expect(await campanhas.papelDe(campanha.id, "mestre")).toBe("mestre");
  });

  it("recusa dados inválidos antes de gravar", async () => {
    await expect(
      campanhas.criar("mestre", { nome: "", icone: "caido", cor: "ouro" }),
    ).rejects.toThrow();
  });

  it("isola campanhas: quem não participa não lista nem encontra", async () => {
    const campanha = await campanhas.criar("mestre", {
      nome: "Segredo",
      icone: "caido",
      cor: "vida",
    });
    expect(await campanhas.buscarParaUsuario(campanha.id, "intrusa")).toBeNull();
    expect((await campanhas.listarDoUsuario("intrusa")).map((c) => c.id)).not.toContain(
      campanha.id,
    );
    expect(await campanhas.papelDe(campanha.id, "intrusa")).toBeNull();
    expect(await campanhas.buscarParaUsuario(campanha.id, "mestre")).toMatchObject({
      nome: "Segredo",
    });
  });

  it("edita só os campos enviados", async () => {
    const campanha = await campanhas.criar("mestre", {
      nome: "Farol",
      icone: "magia",
      cor: "magia",
    });
    const editada = await campanhas.editar(campanha.id, "mestre", { proximaSessao: amanha });
    expect(editada).toMatchObject({ nome: "Farol", cor: "magia", proximaSessao: amanha });
    const renomeada = await campanhas.editar(campanha.id, "mestre", {
      nome: "Farol de Brumaclara",
      cor: "cura",
      icone: "pergaminho",
    });
    expect(renomeada).toMatchObject({
      nome: "Farol de Brumaclara",
      cor: "cura",
      icone: "pergaminho",
    });
  });

  it("arquivada some da lista e da busca", async () => {
    const campanha = await campanhas.criar("mestre", {
      nome: "Antiga",
      icone: "caido",
      cor: "vida",
    });
    await campanhas.arquivar(campanha.id);
    expect(await campanhas.buscarParaUsuario(campanha.id, "mestre")).toBeNull();
    expect((await campanhas.listarDoUsuario("mestre")).map((c) => c.id)).not.toContain(campanha.id);
    expect(await campanhas.papelDe(campanha.id, "mestre")).toBeNull();
  });
});

describe("repositório de convites", () => {
  it("convite válido faz entrar como jogador; segunda vez avisa que já participa", async () => {
    const campanha = await campanhas.criar("mestre", {
      nome: "Torre",
      icone: "pergaminho",
      cor: "cura",
    });
    const convite = await convites.gravar({
      codigo: "torre-42",
      campanhaId: campanha.id,
      criadoPor: "mestre",
      expiraEm: amanha,
    });
    expect(convite).toMatchObject({
      codigo: "TORRE-42",
      papel: "jogador",
      campanhaId: campanha.id,
    });

    expect(await convites.aceitar(" torre-42 ", "jogadora", agora)).toEqual({
      campanhaId: campanha.id,
    });
    expect(await convites.aceitar("TORRE-42", "jogadora", agora)).toEqual({ erro: "jaParticipa" });

    const vista = await campanhas.buscarParaUsuario(campanha.id, "jogadora");
    expect(vista).toMatchObject({ papel: "jogador", jogadores: 1 });
    expect(await campanhas.listarParticipantes(campanha.id)).toEqual([
      { contaId: "mestre", nome: "Yuri", papel: "mestre" },
      { contaId: "jogadora", nome: "Lira", papel: "jogador" },
    ]);
  });

  it("código repetido devolve null para a API sortear outro", async () => {
    const campanha = await campanhas.criar("mestre", { nome: "Eco", icone: "magia", cor: "magia" });
    const dados = {
      codigo: "ECO-01",
      campanhaId: campanha.id,
      criadoPor: "mestre",
      expiraEm: amanha,
    };
    expect(await convites.gravar(dados)).not.toBeNull();
    expect(await convites.gravar(dados)).toBeNull();
  });

  it("recusa convite vencido, desconhecido, malformado ou de campanha arquivada", async () => {
    const campanha = await campanhas.criar("mestre", {
      nome: "Velha",
      icone: "caido",
      cor: "vida",
    });
    await convites.gravar({
      codigo: "VELHA-01",
      campanhaId: campanha.id,
      criadoPor: "mestre",
      expiraEm: agora,
    });
    expect(await convites.aceitar("VELHA-01", "jogadora", agora)).toEqual({
      erro: "codigoInvalido",
    });
    expect(await convites.aceitar("NADA-00", "jogadora", agora)).toEqual({
      erro: "codigoInvalido",
    });
    expect(await convites.aceitar("sem hifen", "jogadora", agora)).toEqual({
      erro: "codigoInvalido",
    });

    await convites.gravar({
      codigo: "VELHA-02",
      campanhaId: campanha.id,
      criadoPor: "mestre",
      expiraEm: amanha,
    });
    await campanhas.arquivar(campanha.id);
    expect(await convites.aceitar("VELHA-02", "jogadora", agora)).toEqual({
      erro: "codigoInvalido",
    });
  });
});
