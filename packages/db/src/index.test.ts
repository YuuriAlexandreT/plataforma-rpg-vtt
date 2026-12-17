import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { modulo } from "./index.js";
import { criarBancoDeTeste, type BancoDeTeste } from "./teste/index.js";

describe("@vtt/db", () => {
  it("se identifica", () => {
    expect(modulo.nome).toBe("@vtt/db");
    expect(modulo.descricao.length).toBeGreaterThan(0);
    expect(modulo.estado).toBe("demonstrativo");
  });
});

describe("cliente do banco", () => {
  let banco: BancoDeTeste;
  beforeAll(() => {
    banco = criarBancoDeTeste();
  }, 60_000);
  afterAll(() => banco.descartar());

  it("grava e lê uma campanha com o Mestre", async () => {
    const usuario = await banco.cliente.usuario.create({
      data: { id: "u1", nome: "Yuri", email: "mestre@exemplo.com" },
    });
    const campanha = await banco.cliente.campanha.create({
      data: {
        nome: "A Cripta do Rei Esquecido",
        icone: "caido",
        cor: "ouro",
        participacoes: { create: { usuarioId: usuario.id, papel: "mestre" } },
      },
      include: { participacoes: true },
    });
    expect(campanha.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(campanha.participacoes).toEqual([
      expect.objectContaining({ usuarioId: "u1", papel: "mestre" }),
    ]);
  });

  it("recusa e-mail repetido", async () => {
    await expect(
      banco.cliente.usuario.create({
        data: { id: "u2", nome: "Outro", email: "mestre@exemplo.com" },
      }),
    ).rejects.toThrow();
  });

  it("apagar a campanha apaga participações e convites", async () => {
    const campanha = await banco.cliente.campanha.create({
      data: { nome: "Farol", icone: "magia", cor: "magia" },
    });
    await banco.cliente.participacao.create({
      data: { campanhaId: campanha.id, usuarioId: "u1", papel: "mestre" },
    });
    await banco.cliente.convite.create({
      data: { codigo: "FAROL-01", campanhaId: campanha.id, criadoPor: "u1", expiraEm: new Date() },
    });
    await banco.cliente.campanha.delete({ where: { id: campanha.id } });
    expect(await banco.cliente.convite.count({ where: { campanhaId: campanha.id } })).toBe(0);
    expect(await banco.cliente.participacao.count({ where: { campanhaId: campanha.id } })).toBe(0);
  });
});
