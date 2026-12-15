import "i18next";
import type { TextosDaUi } from "@vtt/ui";
import type ptBR from "./pt-BR.json";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "web";
    resources: { web: typeof ptBR; ui: TextosDaUi };
  }
}
