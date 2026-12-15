import { describe, expect, it } from "vitest";
import { bonusDeProficiencia, mediaDoDado, modificador, nivelNaFaixa } from "./basicas.js";
import { classeDeArmadura, criarCalculosDaFicha, proficiencia, vidaMaxima } from "./ficha.js";
import { item, nyx, rotulos, seren, thorin } from "./teste-dados.js";

const calculos = criarCalculosDaFicha(rotulos);

describe("regras básicas", () => {
  it.each([
    [1, -5],
    [8, -1],
    [10, 0],
    [15, 2],
    [20, 5],
  ])("valor %i tem modificador %i", (valor, mod) => {
    expect(modificador(valor)).toBe(mod);
  });

  it.each([
    [1, 2],
    [4, 2],
    [5, 3],
    [9, 4],
    [13, 5],
    [17, 6],
    [20, 6],
  ])("nível %i dá proficiência +%i", (nivel, bonus) => {
    expect(bonusDeProficiencia(nivel)).toBe(bonus);
  });

  it("média do dado e faixa de nível", () => {
    expect(mediaDoDado(10)).toBe(6);
    expect(nivelNaFaixa(0)).toBe(1);
    expect(nivelNaFaixa(25)).toBe(20);
  });
});

describe("vida máxima", () => {
  it("anão guerreiro de nível 3: 10 + 2×6 + CON 2×3 + Robustez anã 3 = 31", () => {
    const vida = vidaMaxima({ raca: "anao", classe: "guerreiro", nivel: 3, constituicao: 14 });
    expect(vida.total).toBe(31);
    expect(vida.partes.map((parte) => parte.chave)).toEqual([
      "dadoNoNivel1",
      "mediaDosNiveis",
      "constituicao",
      "robustezAna",
    ]);
  });

  it("nível 1 sem robustez e nunca abaixo de 1", () => {
    expect(vidaMaxima({ raca: "humano", classe: "mago", nivel: 1, constituicao: 10 }).total).toBe(
      6,
    );
    expect(vidaMaxima({ raca: "humano", classe: "mago", nivel: 1, constituicao: 1 }).total).toBe(1);
  });
});

describe("classe de armadura", () => {
  it("sem armadura: 10 + Destreza", () => {
    const ca = classeDeArmadura(thorin, {});
    expect(ca.total).toBe(11);
    expect(ca.partes.map((parte) => parte.chave)).toEqual(["semArmadura", "destreza"]);
  });

  it("armadura pesada ignora a Destreza; escudo e item mágico somam", () => {
    const ca = classeDeArmadura(thorin, {
      corpo: item({ id: "cota", nome: "Cota", tipo: "armadura", ca: 16, destrezaMaxima: 0 }),
      maoSecundaria: item({ id: "escudo", tipo: "escudo", ca: 2 }),
      capa: item({ id: "capa", nome: "Capa", tipo: "capa", ca: 1 }),
    });
    expect(ca.total).toBe(19);
    expect(ca.partes).toContainEqual({ chave: "itemMagico", valor: 1, params: { nome: "Capa" } });
  });

  it("armadura média limita a Destreza; leve soma tudo", () => {
    const destro = { ...thorin, atributos: { ...thorin.atributos, destreza: 18 } };
    const media = item({ id: "m", tipo: "armadura", ca: 14, destrezaMaxima: 2 });
    const leve = item({ id: "l", tipo: "armadura", ca: 11, destrezaMaxima: null });
    expect(classeDeArmadura(destro, { corpo: media }).total).toBe(16);
    expect(classeDeArmadura(destro, { corpo: leve }).total).toBe(15);
  });
});

describe("cálculos com nomes", () => {
  it("proficiência e iniciativa (Alerta soma a proficiência)", () => {
    expect(proficiencia(thorin).total).toBe(2);
    expect(calculos.iniciativa(thorin).total).toBe(1);
    expect(calculos.iniciativa(nyx).partes.map((parte) => parte.chave)).toEqual([
      "atributo",
      "talentoAlerta",
    ]);
    expect(calculos.iniciativa(nyx).partes[0]?.params).toEqual({ nome: "atributo:destreza" });
  });

  it("deslocamento vem da raça", () => {
    expect(calculos.deslocamento(thorin).total).toBe(9);
    expect(calculos.deslocamento(nyx)).toEqual({
      total: 10.5,
      partes: [
        {
          chave: "deslocamentoDaRaca",
          valor: 10.5,
          absoluto: true,
          params: { raca: "raca:golias" },
        },
      ],
    });
  });

  it("teste de resistência soma proficiência só nos da classe", () => {
    const forca = calculos.testeDeResistencia(thorin, "forca");
    expect(forca).toMatchObject({ total: 4, proficiente: true });
    expect(forca.partes[1]?.params).toEqual({ classe: "classe:guerreiro" });
    expect(calculos.testeDeResistencia(thorin, "carisma")).toMatchObject({
      total: 0,
      proficiente: false,
    });
  });

  it("perícia do antecedente, da classe ou sem proficiência", () => {
    const atletismo = calculos.periciaDoPersonagem(thorin, "Atletismo");
    expect(atletismo).toMatchObject({ total: 4, proficiente: true, atributo: "forca" });
    expect(atletismo.partes[1]?.params).toEqual({ antecedente: "antecedente:soldado" });
    const percepcao = calculos.periciaDoPersonagem(thorin, "Percepção");
    expect(percepcao.partes[1]).toMatchObject({ chave: "proficienciaDaClasse" });
    expect(calculos.periciaDoPersonagem(thorin, "Arcanismo")).toMatchObject({
      total: -1,
      proficiente: false,
    });
    expect(calculos.periciaDoPersonagem(thorin, "Inexistente").atributo).toBe("inteligencia");
  });

  it("percepção passiva: 10 + Percepção", () => {
    expect(calculos.percepcaoPassiva(thorin).total).toBe(13);
  });

  it("CD e ataque de magia pelo atributo de conjuração", () => {
    expect(calculos.cdDeMagia(seren, "clerigo").total).toBe(14);
    expect(calculos.ataqueDeMagia(seren, "clerigo").total).toBe(6);
    expect(calculos.ataqueDeMagia(seren, "clerigo").partes[1]?.params).toEqual({
      nome: "atributo:sabedoria",
    });
  });
});
