import type { OpcoesDoEditor as OpcoesDoRenderer } from "@vtt/renderer";
import { MotorDoEditor as Motor } from "@vtt/renderer/pixi";
import { criaturasDoEditor, type CenaDoEditor } from "../estado/editor.ts";
import { caminhosDoIcone } from "../../nucleo/renderer/recursos.ts";

/*
 * Ponte entre o editor de cena e o editor PixiJS do @vtt/renderer: entrega os
 * ícones do app e das criaturas. Nos testes do jsdom ele é trocado por
 * teste/editorFalso.ts.
 */

export type OpcoesDoEditor = Omit<OpcoesDoRenderer, "caminhosDoIcone" | "iconeDaCriatura">;
export type MotorDoEditor = Motor;

export const MotorDoEditor = {
  criar: (elemento: HTMLElement, cena: CenaDoEditor, opcoes: OpcoesDoEditor) =>
    Motor.criar(elemento, cena, {
      ...opcoes,
      caminhosDoIcone,
      iconeDaCriatura: (tipo) => criaturasDoEditor[tipo].icone,
    }),
};
