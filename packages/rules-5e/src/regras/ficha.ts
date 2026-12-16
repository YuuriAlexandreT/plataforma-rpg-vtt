import {
  ESPACOS,
  type Atributo,
  type ClasseConjuradora,
  type Espaco,
  type IdDaClasse,
  type IdDaRaca,
  type IdDoAntecedente,
  type Item,
  type Personagem,
} from "@vtt/protocol";
import { bonusDeProficiencia, mediaDoDado, modificador } from "./basicas.js";
import { ATRIBUTO_DE_CONJURACAO } from "./magias.js";
import { LINHAGEM_ELFO_DA_FLORESTA, resistenciasPorNivel } from "./progressao.js";
import { somar, type Parte, type ValorComOrigem } from "./origem.js";
import {
  BENEFICIOS_DO_ANTECEDENTE,
  DADO_DE_VIDA,
  DESLOCAMENTO_DA_RACA,
  PERICIAS,
  RESISTENCIAS_DA_CLASSE,
} from "./tabelas.js";

/*
 * Cálculos da ficha. Seguem o SRD 5.2.1 no que a ficha mostra hoje. Cada
 * número vem com as partes que o formam, e as partes levam os nomes que a
 * interface exibe: por isso os cálculos que citam um nome são criados com os
 * rótulos do idioma da interface (`criarCalculosDaFicha`).
 */

/** Nomes para exibir, no idioma da interface. */
export interface RotulosDaFicha {
  atributo: (id: Atributo) => string;
  classe: (id: IdDaClasse) => string;
  raca: (id: IdDaRaca) => string;
  antecedente: (id: IdDoAntecedente) => string;
}

/** Vida máxima: dado cheio no nível 1, média nos outros, mais CON (e Robustez anã) por nível. */
export function vidaMaxima(dados: {
  raca: IdDaRaca;
  classe: IdDaClasse;
  nivel: number;
  constituicao: number;
}): ValorComOrigem {
  const dado = DADO_DE_VIDA[dados.classe];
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

/** CA pelo que está equipado: armadura (ou 10), Destreza até o limite dela, escudo e itens mágicos. */
export function classeDeArmadura(
  personagem: Personagem,
  equipados: Partial<Record<Espaco, Item>>,
): ValorComOrigem {
  const destreza = modificador(personagem.atributos.destreza);
  const armadura = equipados.corpo;
  const partes: Parte[] = [];
  if (armadura?.ca === undefined) {
    partes.push({ chave: "semArmadura", valor: 10, absoluto: true });
    partes.push({ chave: "destreza", valor: destreza });
  } else {
    partes.push({
      chave: "armadura",
      valor: armadura.ca,
      absoluto: true,
      params: { nome: armadura.nome },
    });
    const maximo = armadura.destrezaMaxima ?? null;
    if (maximo === null) {
      partes.push({ chave: "destreza", valor: destreza });
    } else if (maximo > 0) {
      partes.push({
        chave: "destrezaLimitada",
        valor: Math.min(destreza, maximo),
        params: { maximo },
      });
    }
  }
  // Estilo de luta Defesa: +1 na CA vestindo armadura.
  if (armadura?.ca !== undefined && personagem.estiloDeLuta === "defesa") {
    partes.push({ chave: "estiloDefesa", valor: 1 });
  }
  for (const espaco of ESPACOS) {
    const item = equipados[espaco];
    if (espaco === "corpo" || item?.ca === undefined) continue;
    partes.push(
      item.tipo === "escudo"
        ? { chave: "escudo", valor: item.ca }
        : { chave: "itemMagico", valor: item.ca, params: { nome: item.nome } },
    );
  }
  return somar(partes);
}

export function proficiencia(personagem: Personagem): ValorComOrigem {
  return somar([
    {
      chave: "proficienciaPorNivel",
      valor: bonusDeProficiencia(personagem.nivel),
      params: { nivel: personagem.nivel },
    },
  ]);
}

/** Os cálculos da ficha que citam nomes, criados com os rótulos da interface. */
export function criarCalculosDaFicha(rotulos: RotulosDaFicha) {
  function parteDoAtributo(personagem: Personagem, atributo: Atributo): Parte {
    return {
      chave: "atributo",
      valor: modificador(personagem.atributos[atributo]),
      params: { nome: rotulos.atributo(atributo) },
    };
  }

  function iniciativa(personagem: Personagem): ValorComOrigem {
    const partes = [parteDoAtributo(personagem, "destreza")];
    // O talento Alerta (do Criminoso) soma o bônus de proficiência na iniciativa.
    if (BENEFICIOS_DO_ANTECEDENTE[personagem.idDoAntecedente].talento === "Alerta") {
      partes.push({ chave: "talentoAlerta", valor: bonusDeProficiencia(personagem.nivel) });
    }
    return somar(partes);
  }

  function deslocamento(personagem: Personagem): ValorComOrigem {
    const partes: Parte[] = [
      {
        chave: "deslocamentoDaRaca",
        valor: DESLOCAMENTO_DA_RACA[personagem.idDaRaca],
        absoluto: true,
        params: { raca: rotulos.raca(personagem.idDaRaca) },
      },
    ];
    if (personagem.idDaRaca === "elfo" && personagem.linhagem === LINHAGEM_ELFO_DA_FLORESTA) {
      partes.push({ chave: "deslocamentoDaLinhagem", valor: 1.5 });
    }
    return somar(partes);
  }

  function testeDeResistencia(
    personagem: Personagem,
    atributo: Atributo,
  ): ValorComOrigem & { proficiente: boolean } {
    const partes = [parteDoAtributo(personagem, atributo)];
    const proficiente =
      RESISTENCIAS_DA_CLASSE[personagem.idDaClasse].includes(atributo) ||
      resistenciasPorNivel(personagem.idDaClasse, personagem.nivel).includes(atributo);
    if (proficiente) {
      partes.push({
        chave: "proficienciaDaClasse",
        valor: bonusDeProficiencia(personagem.nivel),
        params: { classe: rotulos.classe(personagem.idDaClasse) },
      });
    }
    return { ...somar(partes), proficiente };
  }

  function periciaDoPersonagem(
    personagem: Personagem,
    nome: string,
  ): ValorComOrigem & { proficiente: boolean; atributo: Atributo } {
    const pericia = PERICIAS.find((item) => item.nome === nome);
    const atributo: Atributo = pericia?.atributo ?? "inteligencia";
    const partes = [parteDoAtributo(personagem, atributo)];
    const bonus = bonusDeProficiencia(personagem.nivel);
    const doAntecedente = BENEFICIOS_DO_ANTECEDENTE[personagem.idDoAntecedente].pericias;
    let proficiente = true;
    if (doAntecedente.includes(nome)) {
      partes.push({
        chave: "proficienciaDoAntecedente",
        valor: bonus,
        params: { antecedente: rotulos.antecedente(personagem.idDoAntecedente) },
      });
    } else if (personagem.pericias.includes(nome)) {
      partes.push({
        chave: "proficienciaDaClasse",
        valor: bonus,
        params: { classe: rotulos.classe(personagem.idDaClasse) },
      });
    } else if (personagem.periciasDaRaca?.includes(nome)) {
      partes.push({
        chave: "proficienciaDaRaca",
        valor: bonus,
        params: { raca: rotulos.raca(personagem.idDaRaca) },
      });
    } else {
      proficiente = false;
    }
    // Especialização dobra a proficiência; só vale em perícia em que já é proficiente.
    if (proficiente && personagem.especializacoes?.includes(nome)) {
      partes.push({ chave: "especializacao", valor: bonus });
    }
    // Ordem Divina Taumaturgo: soma a Sabedoria (mínimo +1) em Arcanismo e Religião.
    if (
      personagem.idDaClasse === "clerigo" &&
      personagem.ordemDivina === "taumaturgo" &&
      (nome === "Arcanismo" || nome === "Religião")
    ) {
      partes.push({
        chave: "ordemTaumaturgo",
        valor: Math.max(1, modificador(personagem.atributos.sabedoria)),
      });
    }
    return { ...somar(partes), proficiente, atributo };
  }

  /** Percepção passiva: 10 + o bônus de Percepção. */
  function percepcaoPassiva(personagem: Personagem): ValorComOrigem {
    return somar([
      { chave: "base", valor: 10, absoluto: true },
      ...periciaDoPersonagem(personagem, "Percepção").partes,
    ]);
  }

  function parteDeConjuracao(personagem: Personagem, classe: ClasseConjuradora) {
    const atributo = ATRIBUTO_DE_CONJURACAO[classe];
    return {
      atributo,
      mod: modificador(personagem.atributos[atributo]),
      proficiencia: bonusDeProficiencia(personagem.nivel),
    };
  }

  /** CD para resistir às suas magias: 8 + proficiência + atributo de conjuração. */
  function cdDeMagia(personagem: Personagem, classe: ClasseConjuradora): ValorComOrigem {
    const { atributo, mod, proficiencia } = parteDeConjuracao(personagem, classe);
    return {
      total: 8 + proficiencia + mod,
      partes: [
        { chave: "base", valor: 8, absoluto: true },
        { chave: "proficienciaPorNivel", valor: proficiencia, params: { nivel: personagem.nivel } },
        { chave: "atributo", valor: mod, params: { nome: rotulos.atributo(atributo) } },
      ],
    };
  }

  /** Bônus de ataque com magia: proficiência + atributo de conjuração. */
  function ataqueDeMagia(personagem: Personagem, classe: ClasseConjuradora): ValorComOrigem {
    const { atributo, mod, proficiencia } = parteDeConjuracao(personagem, classe);
    return {
      total: proficiencia + mod,
      partes: [
        { chave: "proficienciaPorNivel", valor: proficiencia, params: { nivel: personagem.nivel } },
        { chave: "atributo", valor: mod, params: { nome: rotulos.atributo(atributo) } },
      ],
    };
  }

  return {
    iniciativa,
    deslocamento,
    testeDeResistencia,
    periciaDoPersonagem,
    percepcaoPassiva,
    cdDeMagia,
    ataqueDeMagia,
  };
}
