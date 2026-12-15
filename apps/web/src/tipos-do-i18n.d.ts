import "i18next";
import type { TextosDaUi } from "@vtt/ui";
import type { TextosDoWeb } from "./textos.ts";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "web";
    resources: { web: TextosDoWeb; ui: TextosDaUi };
  }
}
