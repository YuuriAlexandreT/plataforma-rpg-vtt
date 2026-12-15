import { beforeEach, describe, expect, it } from "vitest";
import { montarCena, ultimoAtaque, useMesa } from "./mesa.ts";
import { montarCenaDoMestre, personagensDaCripta, salasReveladasDoMestre } from "./mestre.ts";

const mesa = () => useMesa.getState();
const token = (id: string) => mesa().cena?.tokens.find((item) => item.id === id);
/** d20 = 15 (acerta CA 14) e 3 em qualquer outro dado. */
const dadosFixos = (lados: number) => (lados === 20 ? 15 : 3);

function porLado(id: string, x: number, y: number) {
  const cena = mesa().cena;
  if (cena === null) throw new Error("sem cena");
  useMesa.setState({
    cena: {
      ...cena,
      tokens: cena.tokens.map((item) => (item.id === id ? { ...item, posicao: { x, y } } : item)),
    },
  });
}

describe("mesa do Mestre", () => {
  beforeEach(() => {
    mesa().abrir(montarCenaDoMestre(), null, salasReveladasDoMestre);
  });

  it("abre com o primeiro da iniciativa na vez, névoa fora do salão e dois tokens escondidos", () => {
    expect(mesa().mestre).toBe(true);
    expect(mesa().ordem).toEqual([
      "bram",
      "nyx",
      "esqueleto-1",
      "esqueleto-2",
      "tomas",
      "guardiao",
      "esqueleto-3",
    ]);
    expect(mesa().meuToken).toBe("bram");
    expect(mesa().salasReveladas).toEqual([true, false, false]);
    expect(
      mesa()
        .cena?.tokens.filter((item) => item.oculto === true)
        .map((item) => item.id),
    ).toEqual(["esqueleto-3", "guardiao"]);
    expect(mesa().registro.map((entrada) => entrada.chave)).toEqual(["inicioMestre"]);
    expect(personagensDaCripta.map((personagem) => personagem.nivel)).toEqual([3, 3, 3]);
  });

  it("Fim do turno passa a vez, pula quem caiu e vira a rodada", () => {
    mesa().encerrarTurno();
    expect(mesa().meuToken).toBe("nyx");
    expect(mesa().recursos.movimento).toBe(6);
    const cena = mesa().cena;
    if (cena === null) throw new Error("sem cena");
    useMesa.setState({
      cena: {
        ...cena,
        tokens: cena.tokens.map((item) =>
          item.id === "esqueleto-1" ? { ...item, vida: 0 } : item,
        ),
      },
    });
    mesa().encerrarTurno();
    expect(mesa().meuToken).toBe("esqueleto-2");
    for (let i = 0; i < 4; i++) mesa().encerrarTurno();
    expect(mesa().meuToken).toBe("bram");
    expect(mesa().rodada).toBe(2);
    expect(mesa().registro.at(-2)?.chave).toBe("novaRodada");
    expect(mesa().registro.at(-1)).toMatchObject({
      chave: "vezDe",
      params: { nome: "Bram Pedra-Funda" },
    });
  });

  it("na vez de um inimigo, o Mestre ataca o grupo; não se ataca o próprio lado", () => {
    mesa().encerrarTurno();
    mesa().encerrarTurno();
    expect(mesa().meuToken).toBe("esqueleto-1");
    porLado("esqueleto-1", 5, 9);
    expect(mesa().atacar("esqueleto-2", dadosFixos)).toEqual({ ok: false, motivo: "naoEInimigo" });
    const vidaAntes = token("bram")?.vida ?? 0;
    expect(mesa().atacar("bram", dadosFixos)).toMatchObject({ ok: true, acertou: true });
    expect(token("bram")?.vida).toBeLessThan(vidaAntes);
  });

  it("sobrescrever troca o dano do último ataque e corrige a vida, nos dois sentidos", () => {
    porLado("bram", 8, 4);
    const resultado = mesa().atacar("esqueleto-1", dadosFixos);
    if (!resultado.ok) throw new Error("o ataque devia acontecer");
    const ataque = ultimoAtaque(mesa().registro);
    if (ataque === undefined) throw new Error("sem ataque no registro");
    expect(token("esqueleto-1")?.vida).toBe(13 - resultado.dano);

    expect(mesa().sobrescrever(ataque.id, 20)).toBe(true);
    expect(token("esqueleto-1")?.vida).toBe(0);
    expect(mesa().sobrescrever(ataque.id, 2)).toBe(true);
    expect(token("esqueleto-1")?.vida).toBe(11);
    expect(mesa().registro.at(-1)).toMatchObject({
      chave: "sobrescrito",
      params: { atacante: "Bram Pedra-Funda", alvo: "Esqueleto 1", de: 20, para: 2 },
    });
    // O mesmo valor, ou uma entrada que não é ataque, não muda nada.
    expect(mesa().sobrescrever(ataque.id, 2)).toBe(false);
    expect(mesa().sobrescrever(mesa().registro[0]?.id ?? -1, 5)).toBe(false);
    // Dano negativo vira zero e a vida não passa do máximo.
    expect(mesa().sobrescrever(ataque.id, -4)).toBe(true);
    expect(token("esqueleto-1")?.vida).toBe(13);
  });

  it("Desfazer volta mover, atacar, esconder, névoa e a vez, um passo por vez", () => {
    expect(mesa().desfazer()).toBe(false);
    porLado("bram", 8, 4);
    mesa().mover({ x: 8, y: 5 });
    mesa().atacar("esqueleto-1", dadosFixos);
    mesa().alternarOculto("esqueleto-2");
    mesa().alternarSala(1);
    mesa().encerrarTurno();
    expect(mesa().historico).toHaveLength(5);

    mesa().desfazer();
    expect(mesa().meuToken).toBe("bram");
    mesa().desfazer();
    expect(mesa().salasReveladas).toEqual([true, false, false]);
    mesa().desfazer();
    expect(token("esqueleto-2")?.oculto).toBeUndefined();
    mesa().desfazer();
    expect(token("esqueleto-1")?.vida).toBe(13);
    expect(mesa().recursos.acao).toBe(true);
    mesa().desfazer();
    expect(token("bram")?.posicao).toEqual({ x: 8, y: 4 });
    expect(mesa().registro.at(-1)?.chave).toBe("desfeito");
    expect(mesa().desfazer()).toBe(false);
  });

  it("guarda no máximo 30 passos e ignora sala ou token que não existem", () => {
    for (let i = 0; i < 40; i++) mesa().alternarSala(2);
    expect(mesa().historico).toHaveLength(30);
    mesa().alternarSala(9);
    mesa().alternarOculto("ninguem");
    expect(mesa().historico).toHaveLength(30);
  });

  it("na mesa do jogador não há histórico nem névoa", () => {
    mesa().abrir(montarCena(personagensDaCripta), "nyx");
    expect(mesa().mestre).toBe(false);
    expect(mesa().salasReveladas).toEqual([true, true, true]);
    mesa().alternarSala(0);
    expect(mesa().historico).toEqual([]);
  });
});
