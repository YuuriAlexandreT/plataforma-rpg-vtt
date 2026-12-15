import { beforeEach, describe, expect, it } from "vitest";
import { cenaInicial, chaveDo, contagemPorTipo, elementoEm, useEditor } from "./editor.ts";

const estado = () => useEditor.getState();

describe("editor de cena", () => {
  beforeEach(() => {
    estado().reiniciar();
  });

  it("a cripta de exemplo tem paredes, porta, luzes, baú, esqueletos e névoa", () => {
    const cena = cenaInicial();
    expect(contagemPorTipo(cena)).toEqual({ parede: 79, porta: 1, luz: 2, objeto: 1, criatura: 2 });
    expect(cena.nevoa).toHaveLength(126);
    expect(cena.nevoa).toContain("13,0");
    expect(elementoEm(cena, { x: 12, y: 7 })).toMatchObject({ tipo: "porta", estado: "trancada" });
  });

  it("Selecionar escolhe a peça do quadrado ou nada", () => {
    expect(estado().aplicar({ x: 16, y: 5 })).toEqual({
      acao: "selecionou",
      id: "criatura-esqueleto-1",
    });
    expect(estado().selecionado).toBe("criatura-esqueleto-1");
    expect(estado().aplicar({ x: 5, y: 5 })).toEqual({ acao: "nada" });
    expect(estado().selecionado).toBeNull();
  });

  it("Paredes ergue e derruba; não põe parede sobre outra peça", () => {
    estado().escolherFerramenta("paredes");
    expect(estado().aplicar({ x: 5, y: 5 })).toMatchObject({ acao: "pos", tipo: "parede" });
    expect(elementoEm(estado().cena, { x: 5, y: 5 })?.tipo).toBe("parede");
    expect(estado().aplicar({ x: 5, y: 5 })).toEqual({ acao: "tirou", tipo: "parede" });
    expect(elementoEm(estado().cena, { x: 5, y: 5 })).toBeUndefined();
    expect(estado().aplicar({ x: 19, y: 3 })).toEqual({ acao: "nada" });
    expect(estado().aplicar({ x: 40, y: 3 })).toEqual({ acao: "nada" });
  });

  it("peças novas ficam selecionadas para ajustar as propriedades", () => {
    estado().escolherFerramenta("portas");
    const porta = estado().aplicar({ x: 3, y: 8 });
    expect(porta).toMatchObject({ acao: "pos", tipo: "porta" });
    const id = porta.acao === "pos" ? porta.id : "";
    expect(estado().selecionado).toBe(id);
    estado().alterar(id, { estado: "aberta" });
    expect(elementoEm(estado().cena, { x: 3, y: 8 })).toMatchObject({ estado: "aberta" });
  });

  it("luz pode ficar sobre uma criatura; o alcance fica entre 1 e 12", () => {
    estado().escolherFerramenta("luzes");
    const luz = estado().aplicar({ x: 16, y: 5 });
    expect(luz).toMatchObject({ acao: "pos", tipo: "luz" });
    const id = luz.acao === "pos" ? luz.id : "";
    estado().alterar(id, { raio: 40, cor: "magica" });
    expect(elementoEm(estado().cena, { x: 16, y: 5 })).toMatchObject({ raio: 12, cor: "magica" });
    estado().alterar(id, { raio: 0 });
    expect(elementoEm(estado().cena, { x: 16, y: 5 })).toMatchObject({ raio: 1 });
  });

  it("criaturas ganham nome numerado e a vida fica entre 0 e o máximo", () => {
    estado().escolherCriatura("esqueleto");
    expect(estado().ferramenta).toBe("criaturas");
    estado().aplicar({ x: 4, y: 4 });
    const criatura = elementoEm(estado().cena, { x: 4, y: 4 });
    expect(criatura).toMatchObject({ nome: "Esqueleto 3", vida: 13, oculta: false });
    estado().alterar(criatura?.id ?? "", { vida: 99, oculta: true, nome: "Guarda" });
    expect(elementoEm(estado().cena, { x: 4, y: 4 })).toMatchObject({
      nome: "Guarda",
      vida: 13,
      oculta: true,
    });
    estado().alterar(criatura?.id ?? "", { vida: -3 });
    expect(elementoEm(estado().cena, { x: 4, y: 4 })).toMatchObject({ vida: 0 });
  });

  it("objetos mudam de tipo e de nome", () => {
    estado().escolherFerramenta("objetos");
    estado().aplicar({ x: 2, y: 2 });
    const id = estado().selecionado ?? "";
    estado().alterar(id, { objeto: "corda", nome: "Corda velha" });
    expect(elementoEm(estado().cena, { x: 2, y: 2 })).toMatchObject({
      objeto: "corda",
      nome: "Corda velha",
    });
  });

  it("Névoa cobre e revela", () => {
    estado().escolherFerramenta("nevoa");
    expect(estado().aplicar({ x: 13, y: 1 })).toEqual({ acao: "revelou" });
    expect(estado().cena.nevoa).not.toContain(chaveDo({ x: 13, y: 1 }));
    expect(estado().aplicar({ x: 2, y: 2 })).toEqual({ acao: "cobriu" });
    expect(estado().cena.nevoa).toContain("2,2");
  });

  it("remover tira a peça e limpa a seleção", () => {
    estado().selecionar("objeto-bau");
    estado().remover("objeto-bau");
    expect(elementoEm(estado().cena, { x: 19, y: 3 })).toBeUndefined();
    expect(estado().selecionado).toBeNull();
  });

  it("Desfazer e Refazer percorrem o histórico; mudança nova apaga o futuro", () => {
    estado().escolherFerramenta("paredes");
    estado().aplicar({ x: 5, y: 5 });
    estado().aplicar({ x: 6, y: 5 });
    estado().desfazer();
    expect(elementoEm(estado().cena, { x: 6, y: 5 })).toBeUndefined();
    expect(elementoEm(estado().cena, { x: 5, y: 5 })).toBeDefined();
    estado().refazer();
    expect(elementoEm(estado().cena, { x: 6, y: 5 })).toBeDefined();
    estado().desfazer();
    estado().aplicar({ x: 7, y: 5 });
    expect(estado().futuro).toHaveLength(0);
    estado().desfazer();
    estado().desfazer();
    estado().desfazer();
    expect(contagemPorTipo(estado().cena).parede).toBe(79);
  });

  it("desfazer a criação de uma peça selecionada limpa a seleção", () => {
    estado().escolherFerramenta("luzes");
    estado().aplicar({ x: 3, y: 9 });
    expect(estado().selecionado).not.toBeNull();
    estado().desfazer();
    expect(estado().selecionado).toBeNull();
  });
});
