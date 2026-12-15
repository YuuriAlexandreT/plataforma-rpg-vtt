import type { Cena, CenaDoEditor, Quadrado, Sala, Token } from "@vtt/protocol";
import type { MotorDeEditor, MotorDeMesa, OpcoesDaMesa, OpcoesDoEditor } from "../contratos.js";

/**
 * Substituto da mesa PixiJS nos testes sem WebGL (jsdom). Guarda as chamadas
 * para os testes conferirem e expõe as opções para simular cliques no mapa.
 */
export class MesaFalsa implements MotorDeMesa {
  static ultimo: MesaFalsa | null = null;
  static semWebgl = false;
  readonly chamadas: string[] = [];
  tokens: readonly Token[];

  private constructor(
    cena: Cena,
    readonly opcoes: OpcoesDaMesa,
  ) {
    this.tokens = cena.tokens;
  }

  static criar(_elemento: HTMLElement, cena: Cena, opcoes: OpcoesDaMesa) {
    if (MesaFalsa.semWebgl) return Promise.resolve(null);
    MesaFalsa.ultimo = new MesaFalsa(cena, opcoes);
    return Promise.resolve(MesaFalsa.ultimo);
  }

  atualizarTokens(tokens: readonly Token[]): void {
    this.tokens = tokens;
  }
  mostrarNevoa(cobertas: readonly Sala[], paraOMestre: boolean): void {
    this.chamadas.push(`névoa ${String(cobertas.length)}${paraOMestre ? " mestre" : ""}`);
  }
  destacarSelecionado(id: string | null): void {
    this.chamadas.push(`destacar ${String(id)}`);
  }
  mostrarAlcance(_centro: Quadrado | null, quadrados: number): void {
    this.chamadas.push(`alcance ${String(quadrados)}`);
  }
  mostrarCaminho(de: Quadrado | null, para: Quadrado | null, possivel: boolean): void {
    this.chamadas.push(
      de === null || para === null
        ? "caminho nenhum"
        : `caminho ${String(para.x)},${String(para.y)} ${possivel ? "possível" : "impossível"}`,
    );
  }
  numeroFlutuante(id: string, texto: string): void {
    this.chamadas.push(`número ${id} ${texto}`);
  }
  centralizarEm(id: string): void {
    this.chamadas.push(`centralizar ${id}`);
  }
  posicaoNaTela(): { x: number; y: number } {
    return { x: 100, y: 100 };
  }
  destruir(): void {
    if (MesaFalsa.ultimo === this) MesaFalsa.ultimo = null;
  }
}

/** Substituto do editor PixiJS nos testes sem WebGL. */
export class EditorFalso implements MotorDeEditor {
  static ultimo: EditorFalso | null = null;
  desenhos = 0;
  selecionadoDesenhado: string | null = null;

  private constructor(readonly opcoes: OpcoesDoEditor) {}

  static criar(_elemento: HTMLElement, _cena: CenaDoEditor, opcoes: OpcoesDoEditor) {
    EditorFalso.ultimo = new EditorFalso(opcoes);
    return Promise.resolve(EditorFalso.ultimo);
  }

  desenhar(_cena: CenaDoEditor, selecionado: string | null): void {
    this.desenhos += 1;
    this.selecionadoDesenhado = selecionado;
  }

  destruir(): void {
    if (EditorFalso.ultimo === this) EditorFalso.ultimo = null;
  }
}
