import type { PersonagemDemo } from "../../nucleo/demo/campanhas.ts";
import {
  PERICIAS,
  RESISTENCIAS_DA_CLASSE,
  bonusDeProficiencia,
  classeDeArmadura,
  criarCalculosDaFicha,
  proficiencia,
  vidaMaxima,
} from "@vtt/rules-5e";
import {
  antecedentes,
  atributos,
  classes,
  passoCompleto,
  passos,
  racas,
  type Atributo,
  type IdDaClasse,
  type Rascunho,
} from "./criacao.ts";

/*
 * Ficha do PROTÓTIPO. Os cálculos vêm do motor de regras (@vtt/rules-5e),
 * criados aqui com os nomes do protótipo; cada número vem com as partes que o
 * formam, para a ficha explicar de onde ele vem.
 */

export type { ChaveDaParte, Parte, ValorComOrigem } from "@vtt/rules-5e";

/** As 18 perícias do SRD e o atributo de cada uma. */
export const pericias = PERICIAS;

/** Testes de resistência em que cada classe é proficiente. */
export const resistenciasDaClasse = RESISTENCIAS_DA_CLASSE;

export { bonusDeProficiencia, classeDeArmadura, proficiencia, vidaMaxima };

export function nomeDaClasse(id: IdDaClasse): string {
  return classes.find((classe) => classe.id === id)?.nome ?? id;
}

function nomeDoAtributo(id: Atributo): string {
  return atributos.find((atributo) => atributo.id === id)?.nome ?? id;
}

const calculos = criarCalculosDaFicha({
  atributo: nomeDoAtributo,
  classe: nomeDaClasse,
  raca: (id) => racas.find((raca) => raca.id === id)?.nome ?? id,
  antecedente: (id) => antecedentes.find((antecedente) => antecedente.id === id)?.nome ?? id,
});

export const {
  iniciativa,
  deslocamento,
  testeDeResistencia,
  periciaDoPersonagem,
  percepcaoPassiva,
  cdDeMagia,
  ataqueDeMagia,
} = calculos;

/** Monta o personagem do protótipo a partir de um rascunho completo. */
export function montarPersonagem(rascunho: Rascunho, id: string): PersonagemDemo | null {
  if (!passos.every((passo) => passoCompleto(rascunho, passo))) return null;
  const raca = racas.find((item) => item.id === rascunho.raca);
  const classe = classes.find((item) => item.id === rascunho.classe);
  const antecedente = antecedentes.find((item) => item.id === rascunho.antecedente);
  const { forca, destreza, constituicao, inteligencia, sabedoria, carisma } = rascunho.atributos;
  if (
    raca === undefined ||
    classe === undefined ||
    antecedente === undefined ||
    rascunho.equipamento === undefined ||
    forca === undefined ||
    destreza === undefined ||
    constituicao === undefined ||
    inteligencia === undefined ||
    sabedoria === undefined ||
    carisma === undefined
  ) {
    return null;
  }
  const vida = vidaMaxima({ raca: raca.id, classe: classe.id, nivel: 1, constituicao }).total;
  return {
    id,
    nome: rascunho.nome.trim(),
    raca: raca.nome,
    classe: classe.nome,
    nivel: 1,
    vidaAtual: vida,
    vidaMaxima: vida,
    icone: classe.icone,
    idDaRaca: raca.id,
    idDaClasse: classe.id,
    idDoAntecedente: antecedente.id,
    atributos: { forca, destreza, constituicao, inteligencia, sabedoria, carisma },
    pericias: rascunho.pericias,
    equipamento: rascunho.equipamento,
  };
}
