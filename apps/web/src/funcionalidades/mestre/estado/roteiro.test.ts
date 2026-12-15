import { beforeEach, describe, expect, it } from "vitest";
import {
  ALTURA_DO_CARTAO,
  encaixar,
  LARGURA_DO_CARTAO,
  lugarLivre,
  pontosDaSeta,
  useRoteiro,
} from "./roteiro.ts";

describe("roteiro do Mestre", () => {
  beforeEach(() => {
    useRoteiro.getState().reiniciar();
  });

  it("encaixa na grade de 16 px e não deixa sair do quadro", () => {
    expect(encaixar(23)).toBe(16);
    expect(encaixar(25)).toBe(32);
    expect(encaixar(-40)).toBe(0);
  });

  it("a seta sai pela lateral entre colunas e por baixo na mesma coluna", () => {
    expect(pontosDaSeta({ x: 0, y: 0 }, { x: 300, y: 0 })).toEqual({
      x1: LARGURA_DO_CARTAO,
      y1: ALTURA_DO_CARTAO / 2,
      x2: 300,
      y2: ALTURA_DO_CARTAO / 2,
    });
    expect(pontosDaSeta({ x: 0, y: 0 }, { x: 0, y: 200 })).toEqual({
      x1: LARGURA_DO_CARTAO / 2,
      y1: ALTURA_DO_CARTAO,
      x2: LARGURA_DO_CARTAO / 2,
      y2: 200,
    });
    // Para a esquerda, sai do lado esquerdo e chega no direito.
    expect(pontosDaSeta({ x: 400, y: 0 }, { x: 0, y: 0 }).x2).toBe(LARGURA_DO_CARTAO);
  });

  it("um cartão novo fica abaixo de todos e já selecionado", () => {
    const { cartoes } = useRoteiro.getState();
    const id = useRoteiro.getState().adicionar("npc", "Novo NPC");
    const novo = useRoteiro.getState().cartoes.find((cartao) => cartao.id === id);
    expect(novo).toMatchObject({ tipo: "npc", titulo: "Novo NPC", ...lugarLivre(cartoes) });
    expect(novo?.y).toBeGreaterThan(Math.max(...cartoes.map((cartao) => cartao.y)));
    expect(useRoteiro.getState().selecionado).toBe(id);
  });

  it("liga sem repetir nem ligar a si mesmo; excluir leva as setas junto", () => {
    const roteiro = useRoteiro.getState();
    expect(roteiro.ligar("estrada", "estrada")).toBe(false);
    expect(roteiro.ligar("estrada", "portoes")).toBe(false);
    expect(roteiro.ligar("estrada", "aldric")).toBe(true);
    roteiro.selecionar("aldric");
    roteiro.excluir("aldric");
    const depois = useRoteiro.getState();
    expect(depois.cartoes.some((cartao) => cartao.id === "aldric")).toBe(false);
    expect(depois.ligacoes.some((item) => item.de === "aldric" || item.para === "aldric")).toBe(
      false,
    );
    expect(depois.selecionado).toBeNull();
  });

  it("mover encaixa na grade; editar muda só o cartão pedido", () => {
    const roteiro = useRoteiro.getState();
    roteiro.mover("rei", 101, 203);
    roteiro.editar("rei", { notas: "Cuidado com o trono." });
    const rei = useRoteiro.getState().cartoes.find((cartao) => cartao.id === "rei");
    expect(rei).toMatchObject({ x: 96, y: 208, notas: "Cuidado com o trono." });
    roteiro.desligar("camara", "rei");
    expect(useRoteiro.getState().ligacoes.some((item) => item.para === "rei")).toBe(false);
  });
});
