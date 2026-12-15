import { NAMESPACE_UI, recursosDaUi } from "@vtt/ui";
import i18next, { type i18n, type PostProcessorModule } from "i18next";
import { initReactI18next } from "react-i18next";

export const NAMESPACE_WEB = "web";
export const IDIOMA_PADRAO = "pt-BR";

/** Marcadores do modo de verificação: todo texto traduzido fica entre eles. */
export const MARCA_INICIO = "⟦";
export const MARCA_FIM = "⟧";

const marcarTraducao: PostProcessorModule = {
  type: "postProcessor",
  name: "marcar",
  process: (valor: string) => `${MARCA_INICIO}${valor}${MARCA_FIM}`,
};

export interface OpcoesDoI18n {
  /**
   * Envolve cada texto traduzido em ⟦ ⟧. Usado nos testes para achar
   * texto visível que não veio do arquivo de tradução.
   */
  marcarTextos?: boolean;
}

/**
 * Cria uma instância do i18next com os textos do app (juntados em
 * src/textos.ts). Cada teste pode ter a sua, sem estado global.
 */
export async function criarI18n(
  textos: Record<string, unknown>,
  { marcarTextos = false }: OpcoesDoI18n = {},
): Promise<i18n> {
  const recursos = {
    [IDIOMA_PADRAO]: { ...recursosDaUi[IDIOMA_PADRAO], [NAMESPACE_WEB]: textos },
  };
  const instancia = i18next.createInstance();
  instancia.use(initReactI18next);
  if (marcarTextos) instancia.use(marcarTraducao);
  await instancia.init({
    lng: IDIOMA_PADRAO,
    fallbackLng: IDIOMA_PADRAO,
    supportedLngs: [IDIOMA_PADRAO],
    ns: [NAMESPACE_WEB, NAMESPACE_UI],
    defaultNS: NAMESPACE_WEB,
    resources: recursos,
    interpolation: { escapeValue: false },
    postProcess: marcarTextos ? ["marcar"] : false,
    returnNull: false,
  });
  return instancia;
}
