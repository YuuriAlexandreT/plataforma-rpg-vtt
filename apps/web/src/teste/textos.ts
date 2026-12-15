import { MARCA_FIM, MARCA_INICIO } from "../funcionalidades/nucleo/i18n/configurar.ts";

/** Atributos que leitores de tela ou o navegador mostram ao jogador. */
const ATRIBUTOS_VISIVEIS = ["aria-label", "aria-valuetext", "title", "alt", "placeholder"];

/**
 * Procura texto visível que não veio do arquivo de tradução.
 * Só funciona com o i18n criado com `marcarTextos: true`, que envolve cada texto
 * traduzido em ⟦ ⟧. Partes marcadas com `data-sem-traducao` são dados (nomes de
 * autores, textos de licença) e ficam de fora.
 */
export function textosSemTraducao(raiz: HTMLElement): string[] {
  const problemas: string[] = [];
  const ignorado = (elemento: Element | null) =>
    elemento?.closest("[data-sem-traducao], script, style") != null;

  const percorrer = raiz.ownerDocument.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  // Junta os textos de cada elemento, porque o Trans divide uma frase em vários nós.
  const porElemento = new Map<Element, string>();
  for (let no = percorrer.nextNode(); no !== null; no = percorrer.nextNode()) {
    const pai = no.parentElement;
    if (pai === null || ignorado(pai)) continue;
    const bloco = pai.closest("p, li, h1, h2, h3, button, label, summary, pre") ?? pai;
    porElemento.set(bloco, (porElemento.get(bloco) ?? "") + (no.textContent ?? ""));
  }
  for (const [elemento, texto] of porElemento) {
    const limpo = removerMarcados(texto);
    if (limpo !== "") problemas.push(`texto "${limpo}" em <${elemento.tagName.toLowerCase()}>`);
  }

  for (const elemento of raiz.querySelectorAll("*")) {
    if (ignorado(elemento)) continue;
    for (const atributo of ATRIBUTOS_VISIVEIS) {
      const valor = elemento.getAttribute(atributo);
      if (valor === null) continue;
      const limpo = removerMarcados(valor);
      if (limpo !== "")
        problemas.push(`${atributo}="${valor}" em <${elemento.tagName.toLowerCase()}>`);
    }
  }
  return problemas;
}

/**
 * Tira os trechos marcados e o que não é texto de verdade: espaços, pontuação e
 * símbolos soltos que o JSX deixa entre elementos.
 */
export function removerMarcados(texto: string): string {
  let resto = texto;
  // Marcas podem se aninhar (um texto traduzido dentro de outro, via interpolação).
  for (let anterior = ""; anterior !== resto;) {
    anterior = resto;
    resto = resto.replace(
      new RegExp(`${MARCA_INICIO}[^${MARCA_INICIO}${MARCA_FIM}]*${MARCA_FIM}`, "g"),
      "",
    );
  }
  return resto.replace(/[\s.,:;·()/+\-–—]/g, "");
}
