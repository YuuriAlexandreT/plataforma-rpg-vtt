import type { CenaDemo, Quadrado, Sala, TokenDemo } from "../demo/mesa.ts";
import type { OpcoesDaMesa } from "../mesa/MotorDaMesa.ts";

/**
 * Substituto da mesa PixiJS nos testes do jsdom, que não tem WebGL. Guarda as
 * chamadas para os testes conferirem e simula cliques no mapa.
 */
export class MotorDaMesa {
  static ultimo: MotorDaMesa | null = null;
  static semWebgl = false;
  readonly chamadas: string[] = [];
  tokens: readonly TokenDemo[];

  private constructor(
    cena: CenaDemo,
    readonly opcoes: OpcoesDaMesa,
  ) {
    this.tokens = cena.tokens;
  }

  static criar(_elemento: HTMLElement, cena: CenaDemo, opcoes: OpcoesDaMesa) {
    if (MotorDaMesa.semWebgl) return Promise.resolve(null);
    MotorDaMesa.ultimo = new MotorDaMesa(cena, opcoes);
    return Promise.resolve(MotorDaMesa.ultimo);
  }

  atualizarTokens(tokens: readonly TokenDemo[]): void {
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
    if (MotorDaMesa.ultimo === this) MotorDaMesa.ultimo = null;
  }
}
