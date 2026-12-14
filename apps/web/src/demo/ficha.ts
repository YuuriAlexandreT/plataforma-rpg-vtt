import type { PersonagemDemo } from "./campanhas.ts";
import {
  antecedentes,
  atributos,
  beneficiosDoAntecedente,
  classes,
  dadoDeVida,
  modificador,
  passoCompleto,
  passos,
  racas,
  type Atributo,
  type IdDaClasse,
  type IdDaRaca,
  type Rascunho,
} from "./criacao.ts";

/*
 * Cálculos da ficha do PROTÓTIPO. Seguem o SRD 5.2.1 só no que a ficha mostra,
 * com equipamento fixo de cada classe; o motor de regras de verdade chega na
 * Etapa 4. Cada número vem com as partes que o formam, para a ficha explicar
 * de onde ele vem.
 */

export type ChaveDaParte =
  | "semArmadura"
  | "armadura"
  | "destreza"
  | "destrezaLimitada"
  | "escudo"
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
  | "deslocamentoDaRaca";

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

function somar(partes: Parte[]): ValorComOrigem {
  return { total: partes.reduce((soma, parte) => soma + parte.valor, 0), partes };
}

/** As 18 perícias do SRD e o atributo de cada uma. */
export const pericias = [
  { nome: "Acrobacia", atributo: "destreza" },
  { nome: "Adestrar Animais", atributo: "sabedoria" },
  { nome: "Arcanismo", atributo: "inteligencia" },
  { nome: "Atletismo", atributo: "forca" },
  { nome: "Atuação", atributo: "carisma" },
  { nome: "Enganação", atributo: "carisma" },
  { nome: "Furtividade", atributo: "destreza" },
  { nome: "História", atributo: "inteligencia" },
  { nome: "Intimidação", atributo: "carisma" },
  { nome: "Intuição", atributo: "sabedoria" },
  { nome: "Investigação", atributo: "inteligencia" },
  { nome: "Medicina", atributo: "sabedoria" },
  { nome: "Natureza", atributo: "inteligencia" },
  { nome: "Percepção", atributo: "sabedoria" },
  { nome: "Persuasão", atributo: "carisma" },
  { nome: "Prestidigitação", atributo: "destreza" },
  { nome: "Religião", atributo: "inteligencia" },
  { nome: "Sobrevivência", atributo: "sabedoria" },
] as const satisfies readonly { nome: string; atributo: Atributo }[];

/** Testes de resistência em que cada classe é proficiente. */
export const resistenciasDaClasse: Record<IdDaClasse, readonly Atributo[]> = {
  guerreiro: ["forca", "constituicao"],
  ladino: ["destreza", "inteligencia"],
  clerigo: ["sabedoria", "carisma"],
  mago: ["inteligencia", "sabedoria"],
};

interface Armadura {
  nome: string;
  base: number;
  /** Quanto da Destreza a armadura deixa somar: null é sem limite. */
  destrezaMaxima: number | null;
}

/** Armadura do pacote inicial de cada classe; null é sem armadura. */
const armaduraDoPacote: Record<IdDaClasse, { armadura: Armadura | null; escudo: boolean }> = {
  guerreiro: { armadura: { nome: "Cota de malha", base: 16, destrezaMaxima: 0 }, escudo: false },
  ladino: {
    armadura: { nome: "Armadura de couro", base: 11, destrezaMaxima: null },
    escudo: false,
  },
  clerigo: {
    armadura: { nome: "Camisão de malha", base: 13, destrezaMaxima: 2 },
    escudo: true,
  },
  mago: { armadura: null, escudo: false },
};

/** Deslocamento em metros: 9 m (30 pés), e o golias anda 10,5 m (35 pés). */
const deslocamentoDaRaca: Record<IdDaRaca, number> = {
  anao: 9,
  elfo: 9,
  humano: 9,
  halfling: 9,
  draconato: 9,
  gnomo: 9,
  orc: 9,
  tiefling: 9,
  golias: 10.5,
};

/** Média fixa por nível depois do 1º: metade do dado + 1. */
function mediaDoDado(dado: number): number {
  return dado / 2 + 1;
}

export function bonusDeProficiencia(nivel: number): number {
  return 2 + Math.floor((nivel - 1) / 4);
}

export function nomeDaClasse(id: IdDaClasse): string {
  return classes.find((classe) => classe.id === id)?.nome ?? id;
}

function nomeDoAtributo(id: Atributo): string {
  return atributos.find((atributo) => atributo.id === id)?.nome ?? id;
}

/** Vida máxima: dado cheio no nível 1, média nos outros, mais CON (e Robustez anã) por nível. */
export function vidaMaxima(dados: {
  raca: IdDaRaca;
  classe: IdDaClasse;
  nivel: number;
  constituicao: number;
}): ValorComOrigem {
  const dado = dadoDeVida[dados.classe];
  const partes: Parte[] = [
    { chave: "dadoNoNivel1", valor: dado, absoluto: true, params: { dado } },
  ];
  if (dados.nivel > 1) {
    const media = mediaDoDado(dado);
    partes.push({
      chave: "mediaDosNiveis",
      valor: media * (dados.nivel - 1),
      params: { media, nivel: dados.nivel },
    });
  }
  partes.push({
    chave: "constituicao",
    valor: modificador(dados.constituicao) * dados.nivel,
    params: { count: dados.nivel },
  });
  if (dados.raca === "anao") {
    partes.push({ chave: "robustezAna", valor: dados.nivel, params: { count: dados.nivel } });
  }
  const resultado = somar(partes);
  return { ...resultado, total: Math.max(1, resultado.total) };
}

export function classeDeArmadura(personagem: PersonagemDemo): ValorComOrigem {
  const destreza = modificador(personagem.atributos.destreza);
  const { armadura, escudo } =
    personagem.equipamento === "pacote"
      ? armaduraDoPacote[personagem.idDaClasse]
      : { armadura: null, escudo: false };
  const partes: Parte[] = [];
  if (armadura === null) {
    partes.push({ chave: "semArmadura", valor: 10, absoluto: true });
    partes.push({ chave: "destreza", valor: destreza });
  } else {
    partes.push({
      chave: "armadura",
      valor: armadura.base,
      absoluto: true,
      params: { nome: armadura.nome },
    });
    if (armadura.destrezaMaxima === null) {
      partes.push({ chave: "destreza", valor: destreza });
    } else if (armadura.destrezaMaxima > 0) {
      partes.push({
        chave: "destrezaLimitada",
        valor: Math.min(destreza, armadura.destrezaMaxima),
        params: { maximo: armadura.destrezaMaxima },
      });
    }
  }
  if (escudo) partes.push({ chave: "escudo", valor: 2 });
  return somar(partes);
}

function parteDoAtributo(personagem: PersonagemDemo, atributo: Atributo): Parte {
  return {
    chave: "atributo",
    valor: modificador(personagem.atributos[atributo]),
    params: { nome: nomeDoAtributo(atributo) },
  };
}

export function iniciativa(personagem: PersonagemDemo): ValorComOrigem {
  const partes = [parteDoAtributo(personagem, "destreza")];
  // O talento Alerta (do Criminoso) soma o bônus de proficiência na iniciativa.
  if (beneficiosDoAntecedente[personagem.idDoAntecedente].talento === "Alerta") {
    partes.push({ chave: "talentoAlerta", valor: bonusDeProficiencia(personagem.nivel) });
  }
  return somar(partes);
}

export function proficiencia(personagem: PersonagemDemo): ValorComOrigem {
  return somar([
    {
      chave: "proficienciaPorNivel",
      valor: bonusDeProficiencia(personagem.nivel),
      params: { nivel: personagem.nivel },
    },
  ]);
}

export function deslocamento(personagem: PersonagemDemo): ValorComOrigem {
  const raca = racas.find((item) => item.id === personagem.idDaRaca);
  return somar([
    {
      chave: "deslocamentoDaRaca",
      valor: deslocamentoDaRaca[personagem.idDaRaca],
      absoluto: true,
      params: { raca: raca?.nome ?? personagem.raca },
    },
  ]);
}

export function testeDeResistencia(
  personagem: PersonagemDemo,
  atributo: Atributo,
): ValorComOrigem & { proficiente: boolean } {
  const partes = [parteDoAtributo(personagem, atributo)];
  const proficiente = resistenciasDaClasse[personagem.idDaClasse].includes(atributo);
  if (proficiente) {
    partes.push({
      chave: "proficienciaDaClasse",
      valor: bonusDeProficiencia(personagem.nivel),
      params: { classe: nomeDaClasse(personagem.idDaClasse) },
    });
  }
  return { ...somar(partes), proficiente };
}

export function periciaDoPersonagem(
  personagem: PersonagemDemo,
  nome: string,
): ValorComOrigem & { proficiente: boolean; atributo: Atributo } {
  const pericia = pericias.find((item) => item.nome === nome);
  const atributo: Atributo = pericia?.atributo ?? "inteligencia";
  const partes = [parteDoAtributo(personagem, atributo)];
  const bonus = bonusDeProficiencia(personagem.nivel);
  const doAntecedente = beneficiosDoAntecedente[personagem.idDoAntecedente].pericias;
  if (doAntecedente.includes(nome)) {
    const antecedente = antecedentes.find((item) => item.id === personagem.idDoAntecedente);
    partes.push({
      chave: "proficienciaDoAntecedente",
      valor: bonus,
      params: { antecedente: antecedente?.nome ?? personagem.idDoAntecedente },
    });
  } else if (personagem.pericias.includes(nome)) {
    partes.push({
      chave: "proficienciaDaClasse",
      valor: bonus,
      params: { classe: nomeDaClasse(personagem.idDaClasse) },
    });
  }
  return { ...somar(partes), proficiente: partes.length > 1, atributo };
}

/** Percepção passiva: 10 + o bônus de Percepção. */
export function percepcaoPassiva(personagem: PersonagemDemo): ValorComOrigem {
  return somar([
    { chave: "base", valor: 10, absoluto: true },
    ...periciaDoPersonagem(personagem, "Percepção").partes,
  ]);
}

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
