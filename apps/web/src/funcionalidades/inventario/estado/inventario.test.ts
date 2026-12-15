import { describe, expect, it } from "vitest";
import { useCampanhasDemo, type PersonagemDemo } from "../../nucleo/demo/campanhas.ts";
import {
  bauInicial,
  cabeNoEspaco,
  capacidadeDeCarga,
  cargaTotal,
  danoMedio,
  destinoAutomatico,
  inventarioInicial,
  moverItem,
  useInventario,
  type ItemDemo,
} from "./inventario.ts";

const thorin = useCampanhasDemo
  .getState()
  .campanhas.flatMap((campanha) => campanha.personagens)
  .find((item) => item.id === "thorin") as PersonagemDemo;

function locaisDoThorin() {
  return { inventario: inventarioInicial(thorin), bau: bauInicial() };
}

function nomeNaMochila(locais: ReturnType<typeof locaisDoThorin>, indice: number) {
  return locais.inventario.mochila[indice]?.nome;
}

describe("onde cada item cabe", () => {
  const { inventario } = locaisDoThorin();
  const escudo = inventario.mochila[1] as ItemDemo;
  const espada = inventario.equipados.maoPrincipal as ItemDemo;

  it("escudo só na mão secundária; armadura só no corpo", () => {
    expect(escudo.nome).toBe("Escudo");
    expect(cabeNoEspaco(escudo, "maoSecundaria")).toBe(true);
    expect(cabeNoEspaco(escudo, "maoPrincipal")).toBe(false);
    expect(cabeNoEspaco(escudo, "corpo")).toBe(false);
  });

  it("arma pesada não vai na mão secundária", () => {
    expect(cabeNoEspaco(espada, "maoPrincipal")).toBe(true);
    expect(cabeNoEspaco(espada, "maoSecundaria")).toBe(false);
  });
});

describe("mover itens", () => {
  it("equipa da mochila num espaço vazio", () => {
    const { locais, resultado } = moverItem(
      locaisDoThorin(),
      { onde: "mochila", indice: 0 },
      { onde: "espaco", espaco: "capa" },
    );
    expect(resultado).toMatchObject({ ok: true, item: { nome: "Manto de proteção" } });
    expect(locais.inventario.equipados.capa?.nome).toBe("Manto de proteção");
    expect(locais.inventario.mochila[0]).toBeNull();
  });

  it("recusa um item que não cabe no espaço", () => {
    const antes = locaisDoThorin();
    const { locais, resultado } = moverItem(
      antes,
      { onde: "mochila", indice: 0 },
      { onde: "espaco", espaco: "cabeca" },
    );
    expect(resultado).toMatchObject({ ok: false, motivo: "naoCabe" });
    expect(locais).toBe(antes);
  });

  it("troca de lugar quando o destino está ocupado", () => {
    const comEspadaLonga = moverItem(
      locaisDoThorin(),
      { onde: "mochila", indice: 2 },
      { onde: "espaco", espaco: "maoPrincipal" },
    );
    expect(comEspadaLonga.resultado).toMatchObject({
      ok: true,
      trocouCom: { nome: "Espada grande" },
    });
    expect(comEspadaLonga.locais.inventario.equipados.maoPrincipal?.nome).toBe("Espada longa");
    expect(nomeNaMochila(comEspadaLonga.locais, 2)).toBe("Espada grande");
  });

  it("não troca se o item de volta não cabe no espaço de origem", () => {
    // A cota de malha iria para a mochila e o escudo para o corpo: não pode.
    const { resultado } = moverItem(
      locaisDoThorin(),
      { onde: "espaco", espaco: "corpo" },
      { onde: "mochila", indice: 1 },
    );
    expect(resultado).toMatchObject({ ok: false, motivo: "trocaNaoCabe" });
  });

  it("escudo com arma de duas mãos manda a arma para a mochila", () => {
    const { locais } = moverItem(
      locaisDoThorin(),
      { onde: "mochila", indice: 1 },
      { onde: "espaco", espaco: "maoSecundaria" },
    );
    expect(locais.inventario.equipados.maoSecundaria?.nome).toBe("Escudo");
    expect(locais.inventario.equipados.maoPrincipal).toBeUndefined();
    expect(locais.inventario.mochila.some((celula) => celula?.nome === "Espada grande")).toBe(true);
  });

  it("passa itens entre a mochila e o baú do grupo", () => {
    const { locais } = moverItem(
      locaisDoThorin(),
      { onde: "bau", indice: 0 },
      { onde: "mochila", indice: 20 },
    );
    expect(nomeNaMochila(locais, 20)).toBe("Vingadora sagrada");
    expect(locais.bau[0]).toBeNull();
  });

  it("acha o destino automático para equipar e para guardar", () => {
    const locais = locaisDoThorin();
    const anel = locais.inventario.mochila[3] as ItemDemo;
    expect(destinoAutomatico(locais, anel, "equipar")).toEqual({ onde: "espaco", espaco: "anel1" });
    expect(destinoAutomatico(locais, anel, "mochila")).toEqual({ onde: "mochila", indice: 8 });
    expect(destinoAutomatico(locais, anel, "bau")).toEqual({ onde: "bau", indice: 6 });
  });

  it("o estado guarda a mudança só quando ela dá certo", () => {
    const { mover } = useInventario.getState();
    expect(
      mover(
        "sombras-de-valdoria",
        thorin,
        { onde: "mochila", indice: 0 },
        { onde: "espaco", espaco: "pes" },
      ).ok,
    ).toBe(false);
    expect(useInventario.getState().porPersonagem).toEqual({});
    mover(
      "sombras-de-valdoria",
      thorin,
      { onde: "mochila", indice: 0 },
      { onde: "espaco", espaco: "capa" },
    );
    expect(useInventario.getState().porPersonagem["thorin"]?.equipados.capa?.nome).toBe(
      "Manto de proteção",
    );
  });
});

describe("carga e dano", () => {
  it("soma o peso de tudo que o personagem carrega", () => {
    // Cota 27,5 + espada grande 3 + manto 0,5 + escudo 3 + espada longa 1,5 + anel 0
    // + botas 0,5 + 2 poções 0,5 + 5 tochas 2,5 + corda 2,5 = 41,5 kg.
    expect(cargaTotal(inventarioInicial(thorin))).toBeCloseTo(41.5);
    expect(capacidadeDeCarga(15)).toBe(112.5);
  });

  it("calcula o dano médio", () => {
    expect(danoMedio("2d6 cortante")).toBe(7);
    expect(danoMedio("1d8 + 3 cortante")).toBe(7.5);
    expect(danoMedio("sem dados")).toBeUndefined();
  });
});
