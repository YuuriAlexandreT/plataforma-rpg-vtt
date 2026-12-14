import type { CenaDoEditor } from "../demo/editor.ts";
import type { OpcoesDoEditor } from "../mesa/MotorDoEditor.ts";

/** Substituto do editor PixiJS nos testes do jsdom, que não tem WebGL. */
export class MotorDoEditor {
  static ultimo: MotorDoEditor | null = null;
  desenhos = 0;
  selecionadoDesenhado: string | null = null;

  private constructor(readonly opcoes: OpcoesDoEditor) {}

  static criar(_elemento: HTMLElement, _cena: CenaDoEditor, opcoes: OpcoesDoEditor) {
    MotorDoEditor.ultimo = new MotorDoEditor(opcoes);
    return Promise.resolve(MotorDoEditor.ultimo);
  }

  desenhar(_cena: CenaDoEditor, selecionado: string | null): void {
    this.desenhos += 1;
    this.selecionadoDesenhado = selecionado;
  }

  destruir(): void {
    if (MotorDoEditor.ultimo === this) MotorDoEditor.ultimo = null;
  }
}
