import { create } from "zustand";

/*
 * Roteiro de DEMONSTRAÇÃO do espaço do Mestre (issue #7, revisão do Yuri):
 * a aventura como cartões ligados por setas, como no esboço aprovado.
 * Fica só neste navegador; o roteiro salvo no servidor vem com as cenas (Etapa 5).
 */

export const tiposDeCartao = ["local", "cena", "npc", "pista", "encontro"] as const;
export type TipoDeCartao = (typeof tiposDeCartao)[number];

export interface Cartao {
  id: string;
  tipo: TipoDeCartao;
  titulo: string;
  /** Uma linha que aparece no próprio cartão. */
  resumo: string;
  /** Texto para o Mestre ler em voz alta. */
  lerEmVozAlta: string;
  /** Notas que só o Mestre vê. */
  notas: string;
  /** Posição no quadro, em pixels, do canto de cima à esquerda. */
  x: number;
  y: number;
}

/** Seta de um cartão para o próximo. */
export interface Ligacao {
  de: string;
  para: string;
}

export const LARGURA_DO_CARTAO = 192;
export const ALTURA_DO_CARTAO = 84;
const PASSO_DA_GRADE = 16;

const cartoesIniciais: Cartao[] = [
  {
    id: "estrada",
    tipo: "local",
    titulo: "Estrada da colina",
    resumo: "Chegada à cripta, ao entardecer",
    lerEmVozAlta:
      "A estrada de terra sobe a colina entre pinheiros tortos. No alto, uma porta de pedra meio coberta de musgo espera.",
    notas: "",
    x: 16,
    y: 128,
  },
  {
    id: "portoes",
    tipo: "cena",
    titulo: "Os portões selados",
    resumo: "Mapa: entrada da cripta",
    lerEmVozAlta:
      "Dois portões de bronze, verdes de musgo. Entre eles, um arco de pedra traz letras que ninguém lê há séculos.",
    notas: "",
    x: 240,
    y: 128,
  },
  {
    id: "aldric",
    tipo: "npc",
    titulo: "Irmão Aldric",
    resumo: "Guardião, sabe da maldição",
    lerEmVozAlta:
      "Um velho de manto cinza se levanta de um banco de pedra. — Ninguém entra sem a palavra.",
    notas: "Pede um favor em troca da palavra: levar uma vela acesa até o altar.",
    x: 464,
    y: 32,
  },
  {
    id: "inscricao",
    tipo: "pista",
    titulo: "Inscrição na porta",
    resumo: "Arcanismo, CD 13",
    lerEmVozAlta:
      "Letras antigas, gastas pelo tempo, cobrem o arco de pedra. Algumas ainda brilham fracas quando a tocha se aproxima.",
    notas: "Se passar: a porta abre com a palavra Vigília.",
    x: 464,
    y: 224,
  },
  {
    id: "guardioes",
    tipo: "encontro",
    titulo: "Guardiões esqueletos",
    resumo: "4 esqueletos, fácil",
    lerEmVozAlta: "Ossos estalam no escuro. Quatro figuras se erguem dos nichos das paredes.",
    notas: "Só acordam quando alguém pisa no círculo de runas.",
    x: 688,
    y: 128,
  },
  {
    id: "camara",
    tipo: "cena",
    titulo: "Câmara do rei",
    resumo: "Mapa: salão funerário",
    lerEmVozAlta: "",
    notas: "",
    x: 688,
    y: 288,
  },
  {
    id: "rei",
    tipo: "encontro",
    titulo: "O Rei Esquecido",
    resumo: "Chefe, difícil",
    lerEmVozAlta: "",
    notas: "",
    x: 688,
    y: 448,
  },
];

const ligacoesIniciais: Ligacao[] = [
  { de: "estrada", para: "portoes" },
  { de: "portoes", para: "aldric" },
  { de: "portoes", para: "inscricao" },
  { de: "aldric", para: "guardioes" },
  { de: "inscricao", para: "guardioes" },
  { de: "guardioes", para: "camara" },
  { de: "camara", para: "rei" },
];

/** Encaixa a posição na grade de 16 px e não deixa sair pela esquerda ou por cima. */
export function encaixar(valor: number): number {
  return Math.max(0, Math.round(valor / PASSO_DA_GRADE) * PASSO_DA_GRADE);
}

/** Um lugar livre para um cartão novo: abaixo do cartão mais baixo, na coluna da esquerda. */
export function lugarLivre(cartoes: readonly Cartao[]): { x: number; y: number } {
  const maisBaixo = cartoes.reduce((maior, cartao) => Math.max(maior, cartao.y), -ALTURA_DO_CARTAO);
  return { x: 16, y: encaixar(maisBaixo + ALTURA_DO_CARTAO + 32) };
}

/** Pontos da seta: da borda direita de um cartão para a borda esquerda do outro (ou de baixo para cima). */
export function pontosDaSeta(
  de: Pick<Cartao, "x" | "y">,
  para: Pick<Cartao, "x" | "y">,
): { x1: number; y1: number; x2: number; y2: number } {
  const meioDe = { x: de.x + LARGURA_DO_CARTAO / 2, y: de.y + ALTURA_DO_CARTAO / 2 };
  const meioPara = { x: para.x + LARGURA_DO_CARTAO / 2, y: para.y + ALTURA_DO_CARTAO / 2 };
  const dx = meioPara.x - meioDe.x;
  const dy = meioPara.y - meioDe.y;
  // Na mesma coluna, a seta sai de baixo (ou de cima) em vez dos lados.
  if (Math.abs(dx) < LARGURA_DO_CARTAO / 2) {
    const desce = dy > 0;
    return {
      x1: meioDe.x,
      y1: desce ? de.y + ALTURA_DO_CARTAO : de.y,
      x2: meioPara.x,
      y2: desce ? para.y : para.y + ALTURA_DO_CARTAO,
    };
  }
  const paraADireita = dx > 0;
  return {
    x1: paraADireita ? de.x + LARGURA_DO_CARTAO : de.x,
    y1: meioDe.y,
    x2: paraADireita ? para.x : para.x + LARGURA_DO_CARTAO,
    y2: meioPara.y,
  };
}

interface EstadoDoRoteiro {
  cartoes: Cartao[];
  ligacoes: Ligacao[];
  selecionado: string | null;
  selecionar: (id: string | null) => void;
  mover: (id: string, x: number, y: number) => void;
  editar: (
    id: string,
    mudancas: Partial<Pick<Cartao, "titulo" | "resumo" | "lerEmVozAlta" | "notas">>,
  ) => void;
  /** Cria um cartão num lugar livre, já selecionado; devolve o id. */
  adicionar: (tipo: TipoDeCartao, titulo: string) => string;
  /** Liga dois cartões; recusa ligar um cartão a ele mesmo ou repetir uma seta. */
  ligar: (de: string, para: string) => boolean;
  desligar: (de: string, para: string) => void;
  excluir: (id: string) => void;
  reiniciar: () => void;
}

let contador = 0;

export const useRoteiro = create<EstadoDoRoteiro>()((definir, obter) => ({
  cartoes: cartoesIniciais,
  ligacoes: ligacoesIniciais,
  selecionado: null,
  selecionar: (id) => {
    definir({ selecionado: id });
  },
  mover: (id, x, y) => {
    definir((estado) => ({
      cartoes: estado.cartoes.map((cartao) =>
        cartao.id === id ? { ...cartao, x: encaixar(x), y: encaixar(y) } : cartao,
      ),
    }));
  },
  editar: (id, mudancas) => {
    definir((estado) => ({
      cartoes: estado.cartoes.map((cartao) =>
        cartao.id === id ? { ...cartao, ...mudancas } : cartao,
      ),
    }));
  },
  adicionar: (tipo, titulo) => {
    contador += 1;
    const id = `novo-${String(contador)}`;
    definir((estado) => ({
      cartoes: [
        ...estado.cartoes,
        {
          id,
          tipo,
          titulo,
          resumo: "",
          lerEmVozAlta: "",
          notas: "",
          ...lugarLivre(estado.cartoes),
        },
      ],
      selecionado: id,
    }));
    return id;
  },
  ligar: (de, para) => {
    const { ligacoes } = obter();
    if (de === para || ligacoes.some((item) => item.de === de && item.para === para)) return false;
    definir({ ligacoes: [...ligacoes, { de, para }] });
    return true;
  },
  desligar: (de, para) => {
    definir((estado) => ({
      ligacoes: estado.ligacoes.filter((item) => !(item.de === de && item.para === para)),
    }));
  },
  excluir: (id) => {
    definir((estado) => ({
      cartoes: estado.cartoes.filter((cartao) => cartao.id !== id),
      ligacoes: estado.ligacoes.filter((item) => item.de !== id && item.para !== id),
      selecionado: estado.selecionado === id ? null : estado.selecionado,
    }));
  },
  reiniciar: () => {
    contador = 0;
    definir({ cartoes: cartoesIniciais, ligacoes: ligacoesIniciais, selecionado: null });
  },
}));
