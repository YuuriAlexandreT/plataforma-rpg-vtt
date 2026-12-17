import type { DescricaoDoModulo } from "./modulo.js";

export type { DescricaoDoModulo, EstadoDoModulo } from "./modulo.js";

export const modulo: DescricaoDoModulo = {
  nome: "@vtt/rules-5e",
  descricao: "Motor de regras puro, orientado a eventos",
  estado: "demonstrativo",
};

export { bonusDeProficiencia, mediaDoDado, modificador, nivelNaFaixa } from "./regras/basicas.js";
export {
  BENEFICIOS_DO_ANTECEDENTE,
  DADO_DE_VIDA,
  DESLOCAMENTO_DA_RACA,
  PERICIAS,
  RESISTENCIAS_DA_CLASSE,
} from "./regras/tabelas.js";
export { somar, type ChaveDaParte, type Parte, type ValorComOrigem } from "./regras/origem.js";
export {
  classeDeArmadura,
  criarCalculosDaFicha,
  proficiencia,
  vidaMaxima,
  type RotulosDaFicha,
} from "./regras/ficha.js";
export {
  ATRIBUTO_DE_CONJURACAO,
  ehConjurador,
  espacosDeMagia,
  limiteDePreparadas,
  maiorCirculo,
  quantosTruques,
} from "./regras/magias.js";
export {
  cabeNoEspaco,
  capacidadeDeCarga,
  cargaTotal,
  destinoAutomatico,
  espacoParaEquipar,
  moverItem,
  type Locais,
  type ResultadoDaMudanca,
} from "./regras/inventario.js";
export {
  criarGerador,
  danoMedio,
  lerExpressao,
  rolarD20,
  rolarDano,
  rolarExpressao,
  sorteioDeAleatorio,
  type Expressao,
  type ModoDoD20,
  type Sorteio,
} from "./regras/dados.js";
export {
  chanceDeAcerto,
  distancia,
  ehChao,
  METROS_POR_QUADRADO,
  ordemDeIniciativa,
} from "./regras/mesa.js";
export { dificuldade, orcamentoDoGrupo, xpDoEncontro } from "./regras/encontros.js";
export {
  ataquesPorAcao,
  aumentosDeAtributo,
  caracteristicasAteONivel,
  LINHAGEM_DROW,
  LINHAGEM_ELFO_DA_FLORESTA,
  limiteDeAtributo,
  limiteDeEspecializacoes,
  margemDeCritico,
  NIVEL_DA_SUBCLASSE,
  recursosDaClasse,
  resistenciasPorNivel,
  soproDraconico,
  visaoNoEscuro,
  type ChaveDoRecurso,
  type RecursoDeClasse,
} from "./regras/progressao.js";
