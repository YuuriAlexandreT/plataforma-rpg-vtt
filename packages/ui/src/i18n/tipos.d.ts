// Tipagem das chaves de tradução usadas dentro do pacote ui.
// O app declara a sua própria versão, que inclui também os textos dele.
import "i18next";
import type { TextosDaUi } from "./recursos.ts";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "ui";
    resources: { ui: TextosDaUi };
  }
}
