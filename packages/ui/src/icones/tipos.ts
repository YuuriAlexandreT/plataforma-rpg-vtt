export interface DadosDoIcone {
  readonly nome: string;
  /** Caminhos SVG numa área de 512 × 512. */
  readonly caminhos: readonly string[];
  readonly autor: string;
  readonly site?: string;
  readonly licenca: "CC-BY-3.0" | "CC0-1.0";
  /** Página do ícone em game-icons.net. */
  readonly origem: string;
}
