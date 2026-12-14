import { render, type RenderResult } from "@testing-library/react";
import { ProvedorDeDicas } from "@vtt/ui";
import type { ReactElement } from "react";
import { I18nextProvider } from "react-i18next";
import { criarI18n, type OpcoesDoI18n } from "../i18n/configurar.ts";

/** Renderiza com tradução e dicas, como em main.tsx. */
export async function renderizar(
  elemento: ReactElement,
  opcoes: OpcoesDoI18n = {},
): Promise<RenderResult> {
  const i18n = await criarI18n(opcoes);
  return render(
    <I18nextProvider i18n={i18n}>
      <ProvedorDeDicas>{elemento}</ProvedorDeDicas>
    </I18nextProvider>,
  );
}
