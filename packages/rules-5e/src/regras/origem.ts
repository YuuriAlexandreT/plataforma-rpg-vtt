/*
 * Cada número calculado vem com as partes que o formam, para a interface
 * explicar de onde ele vem. A chave de cada parte é uma chave de tradução.
 */

export type ChaveDaParte =
  | "semArmadura"
  | "armadura"
  | "destreza"
  | "destrezaLimitada"
  | "escudo"
  | "itemMagico"
  | "atributo"
  | "proficienciaDaClasse"
  | "proficienciaDoAntecedente"
  | "talentoAlerta"
  | "base"
  | "dadoNoNivel1"
  | "mediaDosNiveis"
  | "constituicao"
  | "robustezAna"
  | "proficienciaPorNivel"
  | "deslocamentoDaRaca"
  | "deslocamentoDaLinhagem"
  | "proficienciaDaRaca"
  | "especializacao"
  | "ordemTaumaturgo"
  | "estiloDefesa";

export interface Parte {
  chave: ChaveDaParte;
  valor: number;
  /** Valor absoluto (como a base 10 ou a armadura), mostrado sem sinal. */
  absoluto?: true;
  params?: Record<string, string | number>;
}

export interface ValorComOrigem {
  total: number;
  partes: Parte[];
}

export function somar(partes: Parte[]): ValorComOrigem {
  return { total: partes.reduce((soma, parte) => soma + parte.valor, 0), partes };
}
