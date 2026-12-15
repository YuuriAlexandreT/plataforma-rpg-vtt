import type { CaminhosDoIcone } from "@vtt/renderer";
import { icones, type NomeDoIcone } from "@vtt/ui";

/** Os ícones que o app entrega ao renderer, que não conhece a lista. */
export const caminhosDoIcone: CaminhosDoIcone = (nome) =>
  nome in icones ? icones[nome as NomeDoIcone].caminhos : [];
