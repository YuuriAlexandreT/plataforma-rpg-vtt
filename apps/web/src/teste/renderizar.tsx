import { act, render, type RenderResult } from "@testing-library/react";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import type { Roteador } from "../rotas.tsx";
import { ProvedorDeDicas } from "@vtt/ui";
import type { ReactElement } from "react";
import { I18nextProvider } from "react-i18next";
import { criarI18n, type OpcoesDoI18n } from "../funcionalidades/nucleo/i18n/configurar.ts";
import { criarRoteador } from "../rotas.tsx";
import { textosDoWeb } from "../textos.ts";

/** Renderiza um elemento com tradução e dicas, como em main.tsx. */
export async function renderizar(
  elemento: ReactElement,
  opcoes: OpcoesDoI18n = {},
): Promise<RenderResult> {
  const i18n = await criarI18n(textosDoWeb, opcoes);
  return render(
    <I18nextProvider i18n={i18n}>
      <ProvedorDeDicas>{elemento}</ProvedorDeDicas>
    </I18nextProvider>,
  );
}

/** Renderiza o app inteiro já numa rota, com histórico em memória. */
export async function renderizarRota(
  caminho: string,
  opcoes: OpcoesDoI18n = {},
): Promise<RenderResult & { roteador: Roteador }> {
  const roteador = criarRoteador(createMemoryHistory({ initialEntries: [caminho] }));
  const resultado = await renderizar(<RouterProvider router={roteador} />, opcoes);
  await act(() => roteador.load());
  return { ...resultado, roteador };
}
