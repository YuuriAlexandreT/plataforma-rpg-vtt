import ptBR from "./pt-BR.json";

/** Namespace dos textos do pacote ui. O app registra estes recursos no i18next. */
export const NAMESPACE_UI = "ui";

export const recursosDaUi = {
  "pt-BR": { [NAMESPACE_UI]: ptBR },
} as const;

export type TextosDaUi = typeof ptBR;
