import type { OpcoesDaMesa as OpcoesDoRenderer } from "@vtt/renderer";
import { MotorDaMesa as Motor } from "@vtt/renderer/pixi";
import type { CenaDemo } from "../estado/mesa.ts";
import { caminhosDoIcone } from "../../nucleo/renderer/recursos.ts";

/*
 * Ponte entre as telas e a mesa PixiJS do @vtt/renderer: entrega os ícones do
 * app. As telas carregam este arquivo sob demanda, para o PixiJS ficar fora
 * do pacote inicial; nos testes do jsdom ele é trocado por teste/motorFalso.ts.
 */

export type OpcoesDaMesa = Omit<OpcoesDoRenderer, "caminhosDoIcone">;
export type MotorDaMesa = Motor;

export const MotorDaMesa = {
  criar: (elemento: HTMLElement, cena: CenaDemo, opcoes: OpcoesDaMesa) =>
    Motor.criar(elemento, cena, { ...opcoes, caminhosDoIcone }),
};
