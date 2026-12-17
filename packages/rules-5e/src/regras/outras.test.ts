import { describe, expect, it } from "vitest";
import type { Celula, Inventario, Token } from "@vtt/protocol";
import { danoMedio, rolarDano } from "./dados.js";
import { dificuldade, orcamentoDoGrupo, xpDoEncontro } from "./encontros.js";
import {
  cabeNoEspaco,
  capacidadeDeCarga,
  cargaTotal,
  destinoAutomatico,
  espacoParaEquipar,
  moverItem,
  type Locais,
} from "./inventario.js";
import {
  ehConjurador,
  espacosDeMagia,
  limiteDePreparadas,
  maiorCirculo,
  quantosTruques,
} from "./magias.js";
import {
  chanceDeAcerto,
  distancia,
  ehChao,
  METROS_POR_QUADRADO,
  ordemDeIniciativa,
} from "./mesa.js";
import { item } from "./teste-dados.js";

describe("magias", () => {
  it("conjuradores, espaços, círculos, preparadas e truques", () => {
    expect(ehConjurador("mago")).toBe(true);
    expect(ehConjurador("guerreiro")).toBe(false);
    expect(espacosDeMagia(1)).toEqual([2]);
    expect(espacosDeMagia(30)).toEqual([4, 3, 3, 3, 3, 2, 2, 1, 1]);
    expect(maiorCirculo(5)).toBe(3);
    expect(limiteDePreparadas("clerigo", 5)).toBe(9);
    expect(limiteDePreparadas("mago", 20)).toBe(25);
    expect([1, 4, 10].map(quantosTruques)).toEqual([3, 4, 5]);
  });
});

describe("dados", () => {
  it("média e rolagem com sorteio injetado", () => {
    expect(danoMedio("2d6 cortante")).toBe(7);
    expect(danoMedio("1d8 + 3 cortante")).toBe(7.5);
    expect(danoMedio("nada")).toBeUndefined();
    expect(rolarDano("2d6 + 2", () => 3)).toBe(8);
    expect(rolarDano("nada", () => 3)).toBe(0);
  });
});

describe("encontros", () => {
  it("orçamento, dificuldade e XP", () => {
    const orcamento = orcamentoDoGrupo([3, 3, 3]);
    expect(orcamento).toEqual({ baixa: 450, moderada: 675, alta: 1200 });
    expect(dificuldade(0, orcamento)).toBe("vazio");
    expect(dificuldade(400, orcamento)).toBe("baixa");
    expect(dificuldade(600, orcamento)).toBe("moderada");
    expect(dificuldade(1000, orcamento)).toBe("alta");
    expect(dificuldade(5000, orcamento)).toBe("acimaDoOrcamento");
    const xp = xpDoEncontro({ id: "e", nome: "e", criaturas: { a: 2, b: 1, c: 4 } }, (id) =>
      id === "a" ? 50 : id === "b" ? 100 : undefined,
    );
    expect(xp).toBe(200);
  });
});

describe("mesa", () => {
  it("chão, distância e chance de acerto", () => {
    const salas = [{ x: 1, y: 1, largura: 2, altura: 2 }];
    expect(ehChao({ x: 1, y: 2 }, salas)).toBe(true);
    expect(ehChao({ x: 3, y: 1 }, salas)).toBe(false);
    expect(distancia({ x: 0, y: 0 }, { x: 3, y: 2 })).toBe(3);
    expect(3 * METROS_POR_QUADRADO).toBe(4.5);
    expect(chanceDeAcerto(5, 15)).toBe(55);
    expect(chanceDeAcerto(20, 5)).toBe(95);
    expect(chanceDeAcerto(0, 30)).toBe(5);
  });

  it("ordem de iniciativa: maior primeiro, grupo no empate, sem os extras", () => {
    const base: Token = {
      id: "",
      nome: "",
      icone: "",
      lado: "grupo",
      posicao: { x: 0, y: 0 },
      vida: 1,
      vidaMaxima: 1,
      ca: 10,
      ataque: { arma: "", bonus: 0, dano: "1d4", alcance: 1 },
      deslocamento: 6,
      iniciativa: 10,
    };
    const tokens: Token[] = [
      { ...base, id: "goblin", lado: "inimigo" },
      { ...base, id: "thorin" },
      { ...base, id: "rapido", iniciativa: 15 },
      { ...base, id: "extra-1", iniciativa: 30 },
    ];
    expect(ordemDeIniciativa(tokens)).toEqual(["rapido", "thorin", "goblin"]);
  });
});

describe("inventário", () => {
  const espada = item({ id: "espada", tipo: "arma" });
  const adaga = item({ id: "adaga", tipo: "arma", leve: true });
  const montante = item({ id: "montante", tipo: "arma", duasMaos: true });
  const escudo = item({ id: "escudo", tipo: "escudo" });
  const anel = item({ id: "anel", tipo: "anel", peso: 0.5, quantidade: 2 });

  function locais(inventario: Partial<Inventario>, bau: Celula[] = [null, null]): Locais {
    return {
      inventario: { equipados: {}, mochila: [null, null], ouro: 0, ...inventario },
      bau,
    };
  }

  it("o que cabe em cada espaço", () => {
    expect(cabeNoEspaco(escudo, "maoSecundaria")).toBe(true);
    expect(cabeNoEspaco(adaga, "maoSecundaria")).toBe(true);
    expect(cabeNoEspaco(espada, "maoSecundaria")).toBe(false);
    expect(cabeNoEspaco(anel, "anel2")).toBe(true);
    expect(espacoParaEquipar(anel, { anel1: anel })).toBe("anel2");
    expect(espacoParaEquipar(anel, { anel1: anel, anel2: anel })).toBe("anel1");
    expect(espacoParaEquipar(adaga, {})).toBe("maoPrincipal");
    expect(espacoParaEquipar(item({ id: "x", tipo: "consumivel" }), {})).toBeUndefined();
  });

  it("move, troca e recusa", () => {
    const inicio = locais({ mochila: [espada, escudo] });
    const equipar = moverItem(
      inicio,
      { onde: "mochila", indice: 0 },
      { onde: "espaco", espaco: "maoPrincipal" },
    );
    expect(equipar.resultado).toMatchObject({ ok: true, item: espada });
    expect(equipar.locais.inventario.equipados.maoPrincipal).toBe(espada);
    expect(
      moverItem(inicio, { onde: "mochila", indice: 0 }, { onde: "espaco", espaco: "cabeca" })
        .resultado,
    ).toMatchObject({ ok: false, motivo: "naoCabe" });
    expect(
      moverItem(inicio, { onde: "bau", indice: 0 }, { onde: "mochila", indice: 1 }).resultado,
    ).toEqual({
      ok: false,
      motivo: "vazio",
    });
    expect(
      moverItem(inicio, { onde: "mochila", indice: 0 }, { onde: "mochila", indice: 0 }).resultado,
    ).toMatchObject({ ok: false, motivo: "mesmoLugar" });

    const troca = moverItem(inicio, { onde: "mochila", indice: 0 }, { onde: "mochila", indice: 1 });
    expect(troca.resultado).toMatchObject({ ok: true, trocouCom: escudo });
    const paraOBau = moverItem(inicio, { onde: "mochila", indice: 1 }, { onde: "bau", indice: 1 });
    expect(paraOBau.locais.bau[1]).toBe(escudo);
    const doEspaco = locais({ equipados: { maoPrincipal: espada }, mochila: [escudo, null] });
    expect(
      moverItem(
        doEspaco,
        { onde: "espaco", espaco: "maoPrincipal" },
        { onde: "mochila", indice: 0 },
      ).resultado,
    ).toMatchObject({ ok: false, motivo: "trocaNaoCabe" });
    const desequipar = moverItem(
      doEspaco,
      { onde: "espaco", espaco: "maoPrincipal" },
      { onde: "mochila", indice: 1 },
    );
    expect(desequipar.locais.inventario.equipados.maoPrincipal).toBeUndefined();
  });

  it("duas mãos libera a outra mão para a mochila, se houver lugar", () => {
    const comEscudo = locais({ equipados: { maoSecundaria: escudo }, mochila: [montante, null] });
    const pegar = moverItem(
      comEscudo,
      { onde: "mochila", indice: 0 },
      { onde: "espaco", espaco: "maoPrincipal" },
    );
    expect(pegar.locais.inventario.equipados.maoSecundaria).toBeUndefined();
    expect(pegar.locais.inventario.mochila).toContain(escudo);
    // Vindo do baú, com a mochila cheia, não há onde pôr o escudo.
    const cheia = locais({ equipados: { maoSecundaria: escudo }, mochila: [espada, anel] }, [
      montante,
    ]);
    expect(
      moverItem(cheia, { onde: "bau", indice: 0 }, { onde: "espaco", espaco: "maoPrincipal" })
        .resultado,
    ).toMatchObject({ ok: false, motivo: "naoCabe" });
    const comMontante = locais({ equipados: { maoPrincipal: montante }, mochila: [escudo, null] });
    const escudoDepois = moverItem(
      comMontante,
      { onde: "mochila", indice: 0 },
      { onde: "espaco", espaco: "maoSecundaria" },
    );
    expect(escudoDepois.locais.inventario.equipados.maoPrincipal).toBeUndefined();
  });

  it("destino automático, carga e capacidade", () => {
    const cheio = locais({ mochila: [espada, anel] }, [escudo, null]);
    expect(destinoAutomatico(cheio, espada, "equipar")).toEqual({
      onde: "espaco",
      espaco: "maoPrincipal",
    });
    expect(
      destinoAutomatico(cheio, item({ id: "p", tipo: "consumivel" }), "equipar"),
    ).toBeUndefined();
    expect(destinoAutomatico(cheio, espada, "mochila")).toBeUndefined();
    expect(destinoAutomatico(cheio, espada, "bau")).toEqual({ onde: "bau", indice: 1 });
    expect(
      cargaTotal({ equipados: { maoSecundaria: escudo }, mochila: [anel, null], ouro: 0 }),
    ).toBe(2);
    expect(capacidadeDeCarga(15)).toBe(112.5);
    expect(capacidadeDeCarga(15, "anao")).toBe(112.5);
    expect(capacidadeDeCarga(15, "golias")).toBe(225);
  });
});
