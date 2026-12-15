import type { NomeDoIcone } from "@vtt/ui";
import { create } from "zustand";
import type { PersonagemDemo } from "./campanhas.ts";
import { modificador } from "./criacao.ts";
import { bonusDeProficiencia, classeDeArmadura, iniciativa } from "./ficha.ts";
import { danoMedio, inventarioInicial, type ItemDemo } from "./inventario.ts";

/*
 * Cena e combate de DEMONSTRAÇÃO para o protótipo da mesa. As regras são um
 * recorte simples do SRD (ataque com d20 contra CA, dano da arma, movimento em
 * quadrados de 1,5 m); o motor de combate de verdade chega na Etapa 7.
 */

/** Cada quadrado da grade tem 1,5 m (5 pés). */
export const METROS_POR_QUADRADO = 1.5;

export interface Quadrado {
  x: number;
  y: number;
}

/** Retângulo de chão, em quadrados: de (x, y) com largura e altura. */
export interface Sala {
  x: number;
  y: number;
  largura: number;
  altura: number;
}

export type Lado = "grupo" | "inimigo";

export interface TokenDemo {
  id: string;
  nome: string;
  icone: NomeDoIcone;
  lado: Lado;
  posicao: Quadrado;
  vida: number;
  vidaMaxima: number;
  ca: number;
  /** Bônus de ataque e dano da arma principal. */
  ataque: { arma: string; bonus: number; dano: string; alcance: number };
  /** Deslocamento em quadrados por turno. */
  deslocamento: number;
  iniciativa: number;
  personagemId?: string;
  /** Escondido dos jogadores; só o Mestre vê (meio transparente). */
  oculto?: boolean;
}

export interface CenaDemo {
  nome: string;
  largura: number;
  altura: number;
  salas: Sala[];
  tokens: TokenDemo[];
}

/** Salão em ruínas com um corredor e uma câmara: o chão onde se pode andar. */
export const salasDaCena: Sala[] = [
  { x: 1, y: 1, largura: 14, altura: 12 },
  { x: 15, y: 6, largura: 6, altura: 3 },
  { x: 21, y: 2, largura: 7, altura: 11 },
];

export function ehChao(quadrado: Quadrado, salas: readonly Sala[] = salasDaCena): boolean {
  return salas.some(
    (sala) =>
      quadrado.x >= sala.x &&
      quadrado.x < sala.x + sala.largura &&
      quadrado.y >= sala.y &&
      quadrado.y < sala.y + sala.altura,
  );
}

/** Distância em quadrados: diagonal conta como um quadrado (regra padrão do SRD). */
export function distancia(a: Quadrado, b: Quadrado): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

/** Chance de acertar, de 5% a 95%: precisa de d20 + bônus ≥ CA. */
export function chanceDeAcerto(bonus: number, ca: number): number {
  const minimoNoDado = Math.min(Math.max(ca - bonus, 2), 20);
  return Math.round(((21 - minimoNoDado) / 20) * 100);
}

/** Rola uma expressão como "2d6 + 2"; o sorteio é injetável para os testes. */
export function rolarDano(dano: string, sortear: (lados: number) => number): number {
  const partes = /^(\d+)d(\d+)(?:\s*\+\s*(\d+))?/.exec(dano);
  if (partes === null) return 0;
  const [, quantos, lados, bonus] = partes;
  let total = Number(bonus ?? 0);
  for (let i = 0; i < Number(quantos); i++) total += sortear(Number(lados));
  return total;
}

export function sortearDado(lados: number): number {
  return 1 + Math.floor(Math.random() * lados);
}

function armaDoPersonagem(personagem: PersonagemDemo): ItemDemo | undefined {
  const { equipados } = inventarioInicial(personagem);
  return equipados.maoPrincipal ?? equipados.distancia;
}

/** Transforma um personagem da campanha num token, com o ataque da arma equipada. */
export function tokenDoPersonagem(
  personagem: PersonagemDemo,
  posicao: Quadrado,
  dadoDeIniciativa: number,
): TokenDemo {
  const arma = armaDoPersonagem(personagem);
  const atributo =
    arma?.tipo === "distancia" || (arma?.leve === true && personagem.idDaClasse === "ladino")
      ? personagem.atributos.destreza
      : personagem.atributos.forca;
  const mod = modificador(atributo);
  const dadoDaArma = /^\d+d\d+/.exec(arma?.dano ?? "1d4")?.[0] ?? "1d4";
  return {
    id: personagem.id,
    nome: personagem.nome,
    icone: personagem.icone,
    lado: "grupo",
    posicao,
    vida: personagem.vidaAtual,
    vidaMaxima: personagem.vidaMaxima,
    ca: classeDeArmadura(personagem, inventarioInicial(personagem).equipados).total,
    ataque: {
      arma: arma?.nome ?? "Desarmado",
      bonus: bonusDeProficiencia(personagem.nivel) + mod,
      dano: mod === 0 ? dadoDaArma : `${dadoDaArma} + ${String(Math.max(mod, 0))}`,
      alcance: arma?.tipo === "distancia" ? 16 : 1,
    },
    deslocamento: personagem.idDaRaca === "golias" ? 7 : 6,
    iniciativa: dadoDeIniciativa + iniciativa(personagem).total,
    personagemId: personagem.id,
  };
}

const posicoesDoGrupo: Quadrado[] = [
  { x: 4, y: 9 },
  { x: 3, y: 10 },
  { x: 5, y: 10 },
  { x: 4, y: 11 },
  { x: 2, y: 11 },
  { x: 6, y: 11 },
];

/** Inimigos de exemplo, inspirados nas criaturas do SRD. */
function inimigos(): TokenDemo[] {
  const goblin = (id: string, nome: string, x: number, y: number, ini: number): TokenDemo => ({
    id,
    nome,
    icone: "goblin",
    lado: "inimigo",
    posicao: { x, y },
    vida: 7,
    vidaMaxima: 7,
    ca: 15,
    ataque: { arma: "Cimitarra", bonus: 4, dano: "1d6 + 2", alcance: 1 },
    deslocamento: 6,
    iniciativa: ini,
  });
  return [
    goblin("goblin-1", "Goblin 1", 9, 4, 14),
    goblin("goblin-2", "Goblin 2", 11, 6, 8),
    {
      id: "lobo",
      nome: "Lobo",
      icone: "lobo",
      lado: "inimigo",
      posicao: { x: 12, y: 3 },
      vida: 11,
      vidaMaxima: 11,
      ca: 12,
      ataque: { arma: "Mordida", bonus: 4, dano: "1d6 + 2", alcance: 1 },
      deslocamento: 8,
      iniciativa: 12,
    },
  ];
}

/** Iniciativa fixa para o protótipo, para a ordem ser sempre a mesma. */
const dadosDeIniciativa = [15, 11, 9, 7, 5, 3];

export function montarCena(personagens: readonly PersonagemDemo[], quantosExtras = 0): CenaDemo {
  const grupo = personagens
    .slice(0, posicoesDoGrupo.length)
    .map((personagem, indice) =>
      tokenDoPersonagem(
        personagem,
        posicoesDoGrupo[indice] ?? { x: 2, y: 2 },
        dadosDeIniciativa[indice] ?? 1,
      ),
    );
  const tokens = [...grupo, ...inimigos()];
  // Modo de carga: espalha criaturas extras pelos quadrados livres para medir o desempenho.
  const ocupados = new Set(
    tokens.map((token) => `${String(token.posicao.x)},${String(token.posicao.y)}`),
  );
  const livres = salasDaCena.flatMap((sala) =>
    Array.from({ length: sala.largura * sala.altura }, (_, i) => ({
      x: sala.x + (i % sala.largura),
      y: sala.y + Math.floor(i / sala.largura),
    })).filter((q) => !ocupados.has(`${String(q.x)},${String(q.y)}`)),
  );
  for (let i = 0; i < quantosExtras && livres.length > 0; i++) {
    const posicao = livres[i % livres.length] ?? { x: 1, y: 1 };
    tokens.push({
      id: `extra-${String(i)}`,
      nome: `Esqueleto ${String(i + 1)}`,
      icone: "esqueleto",
      lado: "inimigo",
      posicao,
      vida: 13,
      vidaMaxima: 13,
      ca: 13,
      ataque: { arma: "Espada curta", bonus: 4, dano: "1d6 + 2", alcance: 1 },
      deslocamento: 6,
      iniciativa: 0,
    });
  }
  return { nome: "Salão do Rei Goblin", largura: 29, altura: 15, salas: salasDaCena, tokens };
}

/** Ordem de iniciativa: maior primeiro; empate fica com o grupo. Extras não entram. */
export function ordemDeIniciativa(tokens: readonly TokenDemo[]): string[] {
  return tokens
    .filter((token) => !token.id.startsWith("extra-"))
    .sort((a, b) => b.iniciativa - a.iniciativa || (a.lado === "grupo" ? -1 : 1))
    .map((token) => token.id);
}

export interface Recursos {
  acao: boolean;
  bonus: boolean;
  reacao: boolean;
  /** Quadrados de movimento que ainda restam. */
  movimento: number;
}

export type ChaveDoRegistro =
  | "inicio"
  | "acerto"
  | "acertoECai"
  | "erro"
  | "espera"
  | "rodada"
  | "examinar"
  | "conversar"
  | "emBreve"
  | "movimento"
  | "vezDe"
  | "inicioMestre"
  | "novaRodada"
  | "sobrescrito"
  | "desfeito";

/** Uma linha do registro de ações; o texto vem do arquivo de tradução. */
export interface EntradaDoRegistro {
  id: number;
  chave: ChaveDoRegistro;
  params: Record<string, string | number>;
}

export type ResultadoDoAtaque =
  | { ok: false; motivo: "semAcao" | "longe" | "caido" | "naoEInimigo" }
  | { ok: true; acertou: boolean; rolagem: number; total: number; dano: number; caiu: boolean };

/** O que o Desfazer do Mestre restaura. */
interface Retrato {
  cena: CenaDemo;
  meuToken: string | null;
  vez: number;
  rodada: number;
  recursos: Recursos;
  salasReveladas: boolean[];
}

interface EstadoDaMesa {
  cena: CenaDemo | null;
  /** Token que este jogador controla; para o Mestre, o token da vez. */
  meuToken: string | null;
  /** Mesa aberta pelo Mestre: ele joga a vez de cada combatente e tem a faixa do Mestre. */
  mestre: boolean;
  ordem: string[];
  vez: number;
  rodada: number;
  recursos: Recursos;
  registro: EntradaDoRegistro[];
  /** Salas sem névoa; as cobertas ficam escuras (para o Mestre, meio transparentes). */
  salasReveladas: boolean[];
  historico: Retrato[];
  /** meuToken null abre a mesa como Mestre. */
  abrir: (cena: CenaDemo, meuToken: string | null, salasReveladas?: boolean[]) => void;
  mover: (destino: Quadrado) => boolean;
  atacar: (alvoId: string, sortear?: (lados: number) => number) => ResultadoDoAtaque;
  /** Passa a vez; os outros combatentes esperam, e a vez volta para o jogador. */
  encerrarTurno: () => void;
  anotar: (chave: ChaveDoRegistro, params?: Record<string, string | number>) => void;
  alternarOculto: (id: string) => void;
  alternarSala: (indice: number) => void;
  /** Troca o dano de um ataque do registro e corrige a vida do alvo. */
  sobrescrever: (entradaId: number, dano: number) => boolean;
  desfazer: () => boolean;
}

const LIMITE_DO_HISTORICO = 30;

/** Último ataque do registro, o que o Mestre pode sobrescrever. */
export function ultimoAtaque(registro: readonly EntradaDoRegistro[]) {
  return registro.findLast((entrada) => typeof entrada.params["alvoId"] === "string");
}

function recursosDe(token: TokenDemo | undefined): Recursos {
  return { acao: true, bonus: true, reacao: true, movimento: token?.deslocamento ?? 0 };
}

let proximoId = 1;

export const useMesa = create<EstadoDaMesa>((definir, ler) => ({
  cena: null,
  meuToken: null,
  mestre: false,
  ordem: [],
  vez: 0,
  rodada: 1,
  recursos: recursosDe(undefined),
  registro: [],
  salasReveladas: [],
  historico: [],
  abrir: (cena, meuToken, salasReveladas) => {
    const ordem = ordemDeIniciativa(cena.tokens);
    const mestre = meuToken === null;
    const vez = mestre ? 0 : Math.max(ordem.indexOf(meuToken), 0);
    const daVez = mestre ? (ordem[0] ?? null) : meuToken;
    const meu = cena.tokens.find((token) => token.id === daVez);
    definir({
      cena,
      meuToken: daVez,
      mestre,
      ordem,
      vez,
      rodada: 1,
      recursos: recursosDe(meu),
      registro: [{ id: proximoId++, chave: mestre ? "inicioMestre" : "inicio", params: {} }],
      salasReveladas: salasReveladas ?? cena.salas.map(() => true),
      historico: [],
    });
  },
  mover: (destino) => {
    const { cena, meuToken, recursos } = ler();
    const meu = cena?.tokens.find((token) => token.id === meuToken);
    if (cena === null || meu === undefined || !ehChao(destino, cena.salas)) return false;
    const ocupado = cena.tokens.some(
      (token) =>
        token.id !== meu.id && token.posicao.x === destino.x && token.posicao.y === destino.y,
    );
    const custo = distancia(meu.posicao, destino);
    if (ocupado || custo === 0 || custo > recursos.movimento) return false;
    guardar();
    definir({
      cena: {
        ...cena,
        tokens: cena.tokens.map((token) =>
          token.id === meu.id ? { ...token, posicao: destino } : token,
        ),
      },
      recursos: { ...recursos, movimento: recursos.movimento - custo },
    });
    ler().anotar("movimento", { nome: meu.nome, metros: custo * METROS_POR_QUADRADO });
    return true;
  },
  atacar: (alvoId, sortear = sortearDado) => {
    const { cena, meuToken, recursos, anotar } = ler();
    const meu = cena?.tokens.find((token) => token.id === meuToken);
    const alvo = cena?.tokens.find((token) => token.id === alvoId);
    if (cena === null || meu === undefined || alvo === undefined) {
      return { ok: false, motivo: "naoEInimigo" };
    }
    if (alvo.lado === meu.lado) return { ok: false, motivo: "naoEInimigo" };
    if (alvo.vida <= 0) return { ok: false, motivo: "caido" };
    if (!recursos.acao) return { ok: false, motivo: "semAcao" };
    if (distancia(meu.posicao, alvo.posicao) > meu.ataque.alcance) {
      return { ok: false, motivo: "longe" };
    }
    const rolagem = sortear(20);
    const total = rolagem + meu.ataque.bonus;
    const acertou = rolagem === 20 || (rolagem !== 1 && total >= alvo.ca);
    const dano = acertou ? rolarDano(meu.ataque.dano, sortear) * (rolagem === 20 ? 2 : 1) : 0;
    const vida = Math.max(alvo.vida - dano, 0);
    guardar();
    definir({
      cena: {
        ...cena,
        tokens: cena.tokens.map((token) => (token.id === alvo.id ? { ...token, vida } : token)),
      },
      recursos: { ...recursos, acao: false },
    });
    anotar(acertou ? (vida === 0 ? "acertoECai" : "acerto") : "erro", {
      atacante: meu.nome,
      alvo: alvo.nome,
      alvoId: alvo.id,
      vidaAntes: alvo.vida,
      arma: meu.ataque.arma,
      rolagem,
      bonus: meu.ataque.bonus,
      total,
      ca: alvo.ca,
      dano,
    });
    return { ok: true, acertou, rolagem, total, dano, caiu: vida === 0 };
  },
  encerrarTurno: () => {
    const { cena, ordem, vez, rodada, meuToken, anotar, mestre } = ler();
    if (cena === null) return;
    if (mestre) {
      // O Mestre passa a vez para o próximo combatente de pé.
      const vivos = (id: string | undefined) =>
        (cena.tokens.find((token) => token.id === id)?.vida ?? 0) > 0;
      let proxima = vez;
      for (let i = 1; i <= ordem.length; i++) {
        const candidata = (vez + i) % ordem.length;
        if (vivos(ordem[candidata])) {
          proxima = candidata;
          break;
        }
      }
      const token = cena.tokens.find((item) => item.id === ordem[proxima]);
      guardar();
      const virou = proxima <= vez;
      definir({
        vez: proxima,
        meuToken: token?.id ?? null,
        rodada: virou ? rodada + 1 : rodada,
        recursos: recursosDe(token),
      });
      if (virou) anotar("novaRodada", { rodada: rodada + 1 });
      anotar("vezDe", { nome: token?.nome ?? "" });
      return;
    }
    // No protótipo os outros só esperam; a vez volta para o jogador na rodada seguinte.
    for (let i = 1; i < ordem.length; i++) {
      const id = ordem[(vez + i) % ordem.length];
      const token = cena.tokens.find((item) => item.id === id);
      if (token !== undefined && token.vida > 0) anotar("espera", { nome: token.nome });
    }
    const meu = cena.tokens.find((token) => token.id === meuToken);
    definir({ rodada: rodada + 1, recursos: recursosDe(meu) });
    anotar("rodada", { rodada: rodada + 1 });
  },
  anotar: (chave, params = {}) => {
    definir((estado) => ({
      registro: [...estado.registro, { id: proximoId++, chave, params }].slice(-50),
    }));
  },
  alternarOculto: (id) => {
    const { cena } = ler();
    if (cena === null || !cena.tokens.some((token) => token.id === id)) return;
    guardar();
    definir({
      cena: {
        ...cena,
        tokens: cena.tokens.map((token) =>
          token.id === id ? { ...token, oculto: token.oculto !== true } : token,
        ),
      },
    });
  },
  alternarSala: (indice) => {
    const { salasReveladas } = ler();
    if (indice < 0 || indice >= salasReveladas.length) return;
    guardar();
    definir({
      salasReveladas: salasReveladas.map((revelada, i) => (i === indice ? !revelada : revelada)),
    });
  },
  sobrescrever: (entradaId, dano) => {
    const { cena, registro, anotar } = ler();
    const entrada = registro.find((item) => item.id === entradaId);
    const alvoId = entrada?.params["alvoId"];
    const alvo = cena?.tokens.find((token) => token.id === alvoId);
    if (cena === null || entrada === undefined || alvo === undefined) return false;
    const novo = Math.max(Math.round(dano), 0);
    const antigo = Number(entrada.params["dano"] ?? 0);
    if (!Number.isFinite(novo) || novo === antigo) return false;
    guardar();
    // Conta só o dano que de fato saiu da vida (a vida não fica abaixo de zero).
    const vidaAntes = Number(entrada.params["vidaAntes"] ?? alvo.vidaMaxima);
    const aplicado = (dano: number) => Math.min(dano, vidaAntes);
    const vida = Math.min(
      Math.max(alvo.vida + aplicado(antigo) - aplicado(novo), 0),
      alvo.vidaMaxima,
    );
    definir({
      cena: {
        ...cena,
        tokens: cena.tokens.map((token) => (token.id === alvo.id ? { ...token, vida } : token)),
      },
      // O dano novo fica na entrada, para um segundo ajuste partir dele.
      registro: registro.map((item) =>
        item.id === entradaId ? { ...item, params: { ...item.params, dano: novo } } : item,
      ),
    });
    anotar("sobrescrito", {
      atacante: entrada.params["atacante"] ?? "",
      alvo: alvo.nome,
      de: antigo,
      para: novo,
    });
    return true;
  },
  desfazer: () => {
    const { historico, anotar } = ler();
    const anterior = historico.at(-1);
    if (anterior === undefined) return false;
    definir({ ...anterior, historico: historico.slice(0, -1) });
    anotar("desfeito");
    return true;
  },
}));

/** Guarda o estado antes de uma mudança, para o Desfazer do Mestre. */
function guardar() {
  const { mestre, cena, meuToken, vez, rodada, recursos, salasReveladas, historico } =
    useMesa.getState();
  if (!mestre || cena === null) return;
  useMesa.setState({
    historico: [...historico, { cena, meuToken, vez, rodada, recursos, salasReveladas }].slice(
      -LIMITE_DO_HISTORICO,
    ),
  });
}

/** Dano médio da arma, para a previsão no menu do alvo. */
export function previsaoDoAtaque(atacante: TokenDemo, alvo: TokenDemo) {
  return {
    chance: chanceDeAcerto(atacante.ataque.bonus, alvo.ca),
    dano: atacante.ataque.dano,
    medio: danoMedio(atacante.ataque.dano) ?? 0,
    arma: atacante.ataque.arma,
  };
}
