import type { Cena, CenaDoEditor, Quadrado, Sala, TipoDeCriatura, Token } from "@vtt/protocol";

/*
 * Contratos do M5: o que a mesa e o editor de cena oferecem a quem os usa.
 * O motor PixiJS (@vtt/renderer/pixi) e o motor falso dos testes
 * (@vtt/renderer/teste) seguem os mesmos contratos.
 */

/** Lado, em pixels, de um quadrado do mapa no zoom 1. */
export const TAMANHO_DO_QUADRADO = 64;

/**
 * Devolve os caminhos SVG (viewBox 512×512) de um ícone pelo nome. O renderer
 * não conhece a lista de ícones: quem o usa passa a sua.
 */
export type CaminhosDoIcone = (nome: string) => readonly string[];

export interface OpcoesDaMesa {
  aoClicarToken: (id: string) => void;
  aoClicarChao: (quadrado: Quadrado) => void;
  aoPassarNoChao: (quadrado: Quadrado | null) => void;
  /** A câmera andou ou mudou o zoom: menus presos a tokens precisam se reposicionar. */
  aoMoverCamera: () => void;
  caminhosDoIcone: CaminhosDoIcone;
}

/** A mesa de jogo: o estado vem de fora; ela desenha e avisa cliques. */
export interface MotorDeMesa {
  atualizarTokens(tokens: readonly Token[]): void;
  mostrarNevoa(cobertas: readonly Sala[], paraOMestre: boolean): void;
  destacarSelecionado(id: string | null): void;
  mostrarAlcance(
    centro: Quadrado | null,
    quadrados: number,
    ehChao: (q: Quadrado) => boolean,
  ): void;
  mostrarCaminho(de: Quadrado | null, para: Quadrado | null, possivel: boolean): void;
  numeroFlutuante(id: string, texto: string, cor: "dano" | "erro"): void;
  centralizarEm(id: string): void;
  posicaoNaTela(id: string): { x: number; y: number } | null;
  destruir(): void;
}

export interface OpcoesDoEditor {
  aoClicar: (quadrado: Quadrado) => void;
  aoPassar: (quadrado: Quadrado | null) => void;
  caminhosDoIcone: CaminhosDoIcone;
  /** Ícone do token de cada criatura que o editor põe no mapa. */
  iconeDaCriatura: (tipo: TipoDeCriatura) => string;
}

/** O editor de cena: recebe a cena inteira e redesenha. */
export interface MotorDeEditor {
  desenhar(cena: CenaDoEditor, selecionado: string | null): void;
  destruir(): void;
}

/** Fábrica comum aos motores: devolve null se o navegador não tiver WebGL. */
export type CriarMotor<C, O, M> = (elemento: HTMLElement, cena: C, opcoes: O) => Promise<M | null>;

export type CriarMesa = CriarMotor<Cena, OpcoesDaMesa, MotorDeMesa>;
export type CriarEditor = CriarMotor<CenaDoEditor, OpcoesDoEditor, MotorDeEditor>;

/** Quadrado do mapa que contém o ponto (em pixels do mundo). */
export function quadradoNoPonto(x: number, y: number): Quadrado {
  return { x: Math.floor(x / TAMANHO_DO_QUADRADO), y: Math.floor(y / TAMANHO_DO_QUADRADO) };
}
