import { describe, expect, it } from "vitest";
import { modulo, quadradoNoPonto, TAMANHO_DO_QUADRADO } from "./index.js";
import { EditorFalso, MesaFalsa } from "./teste/index.js";

describe("@vtt/renderer", () => {
  it("se identifica como demonstrativo", () => {
    expect(modulo.nome).toBe("@vtt/renderer");
    expect(modulo.descricao.length).toBeGreaterThan(0);
    expect(modulo.estado).toBe("demonstrativo");
  });

  it("acha o quadrado de um ponto do mundo", () => {
    expect(quadradoNoPonto(0, 0)).toEqual({ x: 0, y: 0 });
    expect(quadradoNoPonto(TAMANHO_DO_QUADRADO - 1, TAMANHO_DO_QUADRADO)).toEqual({ x: 0, y: 1 });
    expect(quadradoNoPonto(-1, 3.5 * TAMANHO_DO_QUADRADO)).toEqual({ x: -1, y: 3 });
  });
});

const elemento = {} as HTMLElement;
const nada = () => undefined;

describe("motores falsos", () => {
  it("a mesa falsa guarda as chamadas e some ao destruir", async () => {
    const opcoes = {
      aoClicarToken: nada,
      aoClicarChao: nada,
      aoPassarNoChao: nada,
      aoMoverCamera: nada,
      caminhosDoIcone: () => [],
    };
    MesaFalsa.semWebgl = true;
    expect(
      await MesaFalsa.criar(
        elemento,
        { nome: "", largura: 1, altura: 1, salas: [], tokens: [] },
        opcoes,
      ),
    ).toBeNull();
    MesaFalsa.semWebgl = false;
    const mesa = await MesaFalsa.criar(
      elemento,
      { nome: "", largura: 1, altura: 1, salas: [], tokens: [] },
      opcoes,
    );
    if (mesa === null) throw new Error("a mesa falsa não foi criada");
    expect(MesaFalsa.ultimo).toBe(mesa);
    mesa.atualizarTokens([]);
    mesa.mostrarNevoa([], true);
    mesa.destacarSelecionado(null);
    mesa.mostrarAlcance(null, 6);
    mesa.mostrarCaminho(null, null, true);
    mesa.mostrarCaminho({ x: 0, y: 0 }, { x: 1, y: 2 }, false);
    mesa.numeroFlutuante("a", "7");
    mesa.centralizarEm("a");
    expect(mesa.posicaoNaTela()).toEqual({ x: 100, y: 100 });
    expect(mesa.chamadas).toEqual([
      "névoa 0 mestre",
      "destacar null",
      "alcance 6",
      "caminho nenhum",
      "caminho 1,2 impossível",
      "número a 7",
      "centralizar a",
    ]);
    mesa.destruir();
    expect(MesaFalsa.ultimo).toBeNull();
  });

  it("o editor falso conta os desenhos", async () => {
    const cena = { nome: "", largura: 2, altura: 2, elementos: [], nevoa: [] };
    const editor = await EditorFalso.criar(elemento, cena, {
      aoClicar: nada,
      aoPassar: nada,
      caminhosDoIcone: () => [],
      iconeDaCriatura: () => "goblin",
    });
    editor.desenhar(cena, "x");
    expect(editor.desenhos).toBe(1);
    expect(editor.selecionadoDesenhado).toBe("x");
    editor.destruir();
    expect(EditorFalso.ultimo).toBeNull();
  });
});
