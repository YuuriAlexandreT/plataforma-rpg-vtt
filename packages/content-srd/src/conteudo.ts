import type { RegistroDe, TipoDeConteudo } from "@vtt/protocol";

/*
 * O SRD 5.2.1 completo em PT-BR, gerado por `ferramentas/importar.ts` em
 * `src/dados`. Cada tipo é carregado sob demanda, para o app web não levar
 * todos os dados no pacote inicial.
 */

const ARQUIVOS: Record<TipoDeConteudo, () => Promise<{ default: unknown }>> = {
  racas: () => import("./dados/racas.json"),
  classes: () => import("./dados/classes.json"),
  subclasses: () => import("./dados/subclasses.json"),
  caracteristicas: () => import("./dados/caracteristicas.json"),
  antecedentes: () => import("./dados/antecedentes.json"),
  magias: () => import("./dados/magias.json"),
  equipamentos: () => import("./dados/equipamentos.json"),
  itensMagicos: () => import("./dados/itensMagicos.json"),
  criaturas: () => import("./dados/criaturas.json"),
};

/** Todos os registros de um tipo, na ordem do SRD. Os testes validam os dados contra o protocolo. */
export async function carregarConteudo<T extends TipoDeConteudo>(
  tipo: T,
): Promise<readonly RegistroDe<T>[]> {
  const modulo = await ARQUIVOS[tipo]();
  return modulo.default as RegistroDe<T>[];
}

/** Um registro pelo identificador, ou `undefined`. */
export async function buscarNoConteudo<T extends TipoDeConteudo>(
  tipo: T,
  id: string,
): Promise<RegistroDe<T> | undefined> {
  const registros = await carregarConteudo(tipo);
  return registros.find((registro) => registro.id === id);
}
