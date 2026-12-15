import { beforeEach, describe, expect, it } from "vitest";
import { useCampanhasDemo } from "../../nucleo/demo/campanhas.ts";
import {
  chanceDeAcerto,
  distancia,
  ehChao,
  montarCena,
  ordemDeIniciativa,
  previsaoDoAtaque,
  rolarDano,
  useMesa,
} from "./mesa.ts";

const personagens =
  useCampanhasDemo.getState().campanhas.find((campanha) => campanha.id === "sombras-de-valdoria")
    ?.personagens ?? [];

function sequencia(...valores: number[]) {
  let i = 0;
  return () => valores[i++] ?? 1;
}

describe("regras da mesa", () => {
  it("distância em quadrados conta a diagonal como um", () => {
    expect(distancia({ x: 4, y: 9 }, { x: 10, y: 7 })).toBe(6);
    expect(distancia({ x: 1, y: 1 }, { x: 1, y: 1 })).toBe(0);
  });

  it("só o chão das salas é andável", () => {
    expect(ehChao({ x: 1, y: 1 })).toBe(true);
    expect(ehChao({ x: 0, y: 0 })).toBe(false);
    expect(ehChao({ x: 16, y: 7 })).toBe(true);
    expect(ehChao({ x: 16, y: 2 })).toBe(false);
  });

  it("chance de acerto vai de 5% a 95%", () => {
    expect(chanceDeAcerto(4, 15)).toBe(50);
    expect(chanceDeAcerto(10, 5)).toBe(95);
    expect(chanceDeAcerto(0, 30)).toBe(5);
  });

  it("rola o dano somando os dados e o modificador", () => {
    expect(rolarDano("2d6 + 2", sequencia(3, 5))).toBe(10);
    expect(rolarDano("1d8", sequencia(8))).toBe(8);
  });

  it("monta a cena com o grupo, os inimigos e a ordem de iniciativa", () => {
    const cena = montarCena(personagens);
    expect(cena.tokens.map((token) => token.id)).toEqual([
      "thorin",
      "lira",
      "seren",
      "goblin-1",
      "goblin-2",
      "lobo",
    ]);
    const thorin = cena.tokens[0];
    expect(thorin?.ataque).toEqual({
      arma: "Espada grande",
      bonus: 4,
      dano: "2d6 + 2",
      alcance: 1,
    });
    expect(thorin?.ca).toBe(16);
    expect(ordemDeIniciativa(cena.tokens)[0]).toBe("thorin");
  });

  it("o modo de carga põe as criaturas extras em quadrados livres", () => {
    const cena = montarCena(personagens, 200);
    expect(cena.tokens).toHaveLength(206);
    const lugares = new Set(
      cena.tokens.map((token) => `${String(token.posicao.x)},${String(token.posicao.y)}`),
    );
    expect(lugares.size).toBe(206);
    expect(cena.tokens.every((token) => ehChao(token.posicao, cena.salas))).toBe(true);
  });
});

describe("estado da mesa", () => {
  beforeEach(() => {
    useMesa.getState().abrir(montarCena(personagens), "thorin");
  });

  const goblin2 = () => useMesa.getState().cena?.tokens.find((token) => token.id === "goblin-2");

  it("andar gasta movimento; não anda para parede, quadrado ocupado ou longe demais", () => {
    const { mover } = useMesa.getState();
    expect(mover({ x: 0, y: 9 })).toBe(false);
    expect(mover({ x: 3, y: 10 })).toBe(false);
    expect(mover({ x: 11, y: 9 })).toBe(false);
    expect(mover({ x: 6, y: 9 })).toBe(true);
    expect(useMesa.getState().recursos.movimento).toBe(4);
    expect(useMesa.getState().registro.at(-1)).toMatchObject({
      chave: "movimento",
      params: { metros: 3 },
    });
  });

  it("ataque: fora de alcance, acerto com dano, sem ação", () => {
    const { atacar, mover } = useMesa.getState();
    expect(atacar("goblin-2")).toEqual({ ok: false, motivo: "longe" });
    expect(atacar("lira")).toEqual({ ok: false, motivo: "naoEInimigo" });
    mover({ x: 10, y: 7 });
    const resultado = useMesa.getState().atacar("goblin-2", sequencia(15, 2, 3));
    expect(resultado).toMatchObject({ ok: true, acertou: true, total: 19, dano: 7, caiu: true });
    expect(goblin2()?.vida).toBe(0);
    expect(useMesa.getState().registro.at(-1)?.chave).toBe("acertoECai");
    expect(useMesa.getState().atacar("goblin-1")).toEqual({ ok: false, motivo: "semAcao" });
  });

  it("1 natural erra e 20 natural acerta com dano dobrado", () => {
    useMesa.getState().mover({ x: 10, y: 7 });
    expect(useMesa.getState().atacar("goblin-2", sequencia(1))).toMatchObject({ acertou: false });
    useMesa.getState().encerrarTurno();
    expect(useMesa.getState().atacar("goblin-2", sequencia(20, 1, 1))).toMatchObject({
      acertou: true,
      dano: 8,
    });
  });

  it("um alvo caído não pode ser atacado de novo", () => {
    useMesa.getState().mover({ x: 10, y: 7 });
    useMesa.getState().atacar("goblin-2", sequencia(20, 6, 6));
    useMesa.getState().encerrarTurno();
    expect(useMesa.getState().atacar("goblin-2")).toEqual({ ok: false, motivo: "caido" });
  });

  it("fim do turno: os outros esperam, a rodada avança e os recursos voltam", () => {
    useMesa.getState().mover({ x: 6, y: 9 });
    useMesa.getState().encerrarTurno();
    const estado = useMesa.getState();
    expect(estado.rodada).toBe(2);
    expect(estado.recursos).toEqual({ acao: true, bonus: true, reacao: true, movimento: 6 });
    expect(estado.registro.filter((entrada) => entrada.chave === "espera")).toHaveLength(5);
    expect(estado.registro.at(-1)).toMatchObject({ chave: "rodada", params: { rodada: 2 } });
  });

  it("previsão do ataque mostra arma, chance e dano", () => {
    const cena = useMesa.getState().cena;
    const [thorin, , , goblin] = cena?.tokens ?? [];
    if (thorin === undefined || goblin === undefined) throw new Error("cena incompleta");
    expect(previsaoDoAtaque(thorin, goblin)).toEqual({
      arma: "Espada grande",
      chance: 50,
      dano: "2d6 + 2",
      medio: 9,
    });
  });
});
