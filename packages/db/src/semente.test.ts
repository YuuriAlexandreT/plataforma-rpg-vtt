import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { criarRepositorioDeCampanhas } from "./repositorios/campanhas.js";
import { criarRepositorioDeConvites } from "./repositorios/convites.js";
import { CODIGO_DO_CONVITE_DE_EXEMPLO, semearExemplos } from "./semente.js";
import { criarBancoDeTeste, type BancoDeTeste } from "./teste/index.js";

let banco: BancoDeTeste;
const opcoes = { hashDaSenha: "hash-de-teste", conviteValeAte: new Date("2099-01-01T00:00:00Z") };

beforeAll(() => {
  banco = criarBancoDeTeste();
}, 60_000);
afterAll(() => banco.descartar());

describe("dados de exemplo", () => {
  it("a conta de teste vê as mesmas campanhas da demonstração", async () => {
    await semearExemplos(banco.cliente, opcoes);
    const campanhas = await criarRepositorioDeCampanhas(banco.cliente).listarDoUsuario(
      "exemplo-conta-de-teste",
    );
    expect(campanhas.map((c) => [c.nome, c.papel, c.jogadores]).sort()).toEqual([
      ["A Cripta do Rei Esquecido", "mestre", 3],
      ["O Farol de Brumaclara", "jogador", 3],
      ["Sombras sobre Valdoria", "jogador", 3],
    ]);
  });

  it("pode rodar de novo sem duplicar, e o convite de exemplo funciona", async () => {
    await semearExemplos(banco.cliente, opcoes);
    expect(await banco.cliente.usuario.count()).toBe(4);
    const resultado = await criarRepositorioDeConvites(banco.cliente).aceitar(
      CODIGO_DO_CONVITE_DE_EXEMPLO,
      "exemplo-conta-de-teste",
      new Date("2026-12-16T12:00:00Z"),
    );
    expect(resultado).toEqual({ campanhaId: "exemplo-torre-do-arquimago" });
  });

  it("guarda a senha só como hash, na conta de acesso", async () => {
    const acesso = await banco.cliente.contaDeAcesso.findFirst({
      where: { usuarioId: "exemplo-conta-de-teste" },
    });
    expect(acesso).toMatchObject({ provedor: "credential", senha: "hash-de-teste" });
  });
});
