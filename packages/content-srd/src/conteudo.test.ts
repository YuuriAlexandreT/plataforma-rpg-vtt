import { describe, expect, it } from "vitest";
import { CLASSES, ESQUEMAS_DE_CONTEUDO, RACAS, TIPOS_DE_CONTEUDO } from "@vtt/protocol";
import { ATRIBUICAO_DO_SRD, buscarNoConteudo, carregarConteudo } from "./index.js";
import fonte from "./dados/fonte.json" with { type: "json" };

describe("conteúdo do SRD importado", () => {
  it.each(TIPOS_DE_CONTEUDO)("%s confere com o esquema do protocolo", async (tipo) => {
    const registros = await carregarConteudo(tipo);
    expect(registros.length).toBeGreaterThan(0);
    const esquema = ESQUEMAS_DE_CONTEUDO[tipo];
    for (const registro of registros) {
      const resultado = esquema.safeParse(registro);
      expect(resultado.error?.issues, `${tipo}/${registro.id}`).toBeUndefined();
    }
    const ids = registros.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("traz todas as raças e classes do MVP, com os 20 níveis", async () => {
    const racas = await carregarConteudo("racas");
    expect(racas.map((r) => r.id).sort()).toEqual([...RACAS].sort());
    const classes = await carregarConteudo("classes");
    expect(classes.map((c) => c.id).sort()).toEqual([...CLASSES].sort());
  });

  it("as características citadas por classes e subclasses existem", async () => {
    const ids = new Set((await carregarConteudo("caracteristicas")).map((c) => c.id));
    for (const classe of await carregarConteudo("classes")) {
      for (const nivel of classe.niveis) {
        for (const id of nivel.caracteristicas) expect(ids, id).toContain(id);
      }
    }
    for (const subclasse of await carregarConteudo("subclasses")) {
      expect(subclasse.caracteristicas.length).toBeGreaterThan(0);
      for (const id of subclasse.caracteristicas) expect(ids, id).toContain(id);
    }
  });

  it("converte distâncias em metros e pesos em quilos", async () => {
    const anao = await buscarNoConteudo("racas", "anao");
    expect(anao?.nome).toBe("Anão");
    expect(anao?.deslocamento).toBe(9);

    const arcoLongo = await buscarNoConteudo("equipamentos", "longbow");
    expect(arcoLongo?.arma?.alcance).toEqual([45, 180]);
    expect(arcoLongo?.peso).toBe(1);
    expect(arcoLongo?.custo).toEqual({ quantidade: 50, moeda: "po" });

    const cota = await buscarNoConteudo("equipamentos", "chain-mail");
    expect(cota?.armadura).toMatchObject({ ca: 16, somaDestreza: false, forcaMinima: 13 });
  });

  it("os textos vêm em português", async () => {
    const misseis = await buscarNoConteudo("magias", "magic-missile");
    expect(misseis).toMatchObject({ circulo: 1, escola: "evocacao", classes: ["mago"] });
    expect(misseis?.nome).toMatch(/Mísseis Mágicos/);

    const goblin = await buscarNoConteudo("criaturas", "goblin-warrior");
    expect(goblin?.nd).toBe(0.25);
    expect(goblin?.sentidos).toMatch(/Percepção Passiva/);
    expect(goblin?.deslocamento["andar"]).toMatch(/metros/);
  });

  it("só traz magias das classes do MVP", async () => {
    const magias = await carregarConteudo("magias");
    expect(magias.every((m) => m.classes.every((c) => CLASSES.includes(c)))).toBe(true);
  });

  it("devolve undefined para um identificador desconhecido", async () => {
    expect(await buscarNoConteudo("magias", "nao-existe")).toBeUndefined();
  });

  it("traz a atribuição exigida pela licença", () => {
    expect(ATRIBUICAO_DO_SRD).toContain("Creative Commons Attribution 4.0");
  });

  it("registra o commit da fonte", () => {
    expect(fonte.commit).toMatch(/^[0-9a-f]{40}$/);
  });
});
