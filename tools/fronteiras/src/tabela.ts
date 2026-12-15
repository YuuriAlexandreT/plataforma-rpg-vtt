/*
 * A tabela de fronteiras (fronteiras.json): de que módulos internos cada
 * pacote pode depender e que funcionalidades do web cada uma pode usar.
 * Mudar a tabela é uma decisão de arquitetura: registre em docs/decisoes/.
 */

export interface Tabela {
  pacotes: Record<string, { pasta: string; pode: string[] }>;
  /** Pacotes do monorepo que não são módulos (ferramentas de desenvolvimento). */
  ferramentas: string[];
  funcionalidadesDoWeb: {
    pasta: string;
    /** Além do nucleo, que todas podem usar, as funcionalidades de que cada uma depende. */
    pode: Record<string, string[]>;
  };
}

/** Os ciclos de uma relação "depende de", como listas de nomes. Vazio se não houver. */
export function ciclos(relacao: Record<string, readonly string[]>): string[][] {
  const encontrados: string[][] = [];
  // Cada ciclo é achado uma vez, a partir do seu nó de menor nome.
  const visitar = (inicio: string, no: string, caminho: string[]) => {
    for (const vizinho of relacao[no] ?? []) {
      if (vizinho === inicio) encontrados.push([...caminho, vizinho]);
      else if (vizinho > inicio && !caminho.includes(vizinho)) {
        visitar(inicio, vizinho, [...caminho, vizinho]);
      }
    }
  };
  for (const no of Object.keys(relacao).sort()) visitar(no, no, [no]);
  return encontrados;
}
