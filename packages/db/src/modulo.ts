/** Estado de implementação de um módulo do monorepo. */
export type EstadoDoModulo = "estrutura" | "demonstrativo" | "funcional";

export interface DescricaoDoModulo {
  readonly nome: string;
  readonly descricao: string;
  readonly estado: EstadoDoModulo;
}
