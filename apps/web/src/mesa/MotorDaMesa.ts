import { icones, type NomeDoIcone } from "@vtt/ui";
import { Application, Container, Graphics, GraphicsContext, Sprite, Text, Texture } from "pixi.js";
import { Viewport } from "pixi-viewport";
import type { CenaDemo, Quadrado, TokenDemo } from "../demo/mesa.ts";

/*
 * Camada da mesa em PixiJS, fora do React (como pede a seção 6 do plano).
 * O React manda o estado da cena; a mesa desenha e avisa cliques e passagens
 * do mouse. Na Etapa 5 ganha paredes de verdade, visão e névoa.
 */

export const TAMANHO_DO_QUADRADO = 64;
/** Lado, em pixels, da textura de cada token (nítida até o zoom máximo). */
const TAMANHO_DA_TEXTURA = 128;

const cores = {
  fundo: 0x0b0908,
  chao: 0x2a231d,
  chaoAlternado: 0x2e2620,
  grade: 0x8a6d35,
  parede: 0x5a4630,
  grupo: 0x4c9a5b,
  inimigo: 0xb23a3a,
  ouro: 0xc9a45c,
  ouroClaro: 0xe0c283,
  magia: 0x4f7dd1,
  pedra: 0x14110f,
};

export interface OpcoesDaMesa {
  aoClicarToken: (id: string) => void;
  aoClicarChao: (quadrado: Quadrado) => void;
  aoPassarNoChao: (quadrado: Quadrado | null) => void;
  /** A câmera andou ou mudou o zoom: menus presos a tokens precisam se reposicionar. */
  aoMoverCamera: () => void;
}

interface DesenhoDoToken {
  raiz: Container;
  vida: Sprite;
  token: TokenDemo;
}

export class MotorDaMesa {
  private readonly app: Application;
  private readonly viewport: Viewport;
  private readonly camadaDeAlcance = new Graphics();
  private readonly camadaDoCaminho = new Graphics();
  private readonly camadaDosTokens = new Container();
  private readonly camadaDeEfeitos = new Container();
  private readonly tokens = new Map<string, DesenhoDoToken>();
  private readonly texturasDosTokens = new Map<string, Texture>();
  /** Um só anel dourado, que acompanha o token selecionado. */
  private readonly anel = new Graphics();
  private selecionado: string | null = null;

  private constructor(
    app: Application,
    private readonly elemento: HTMLElement,
    cena: CenaDemo,
    private readonly opcoes: OpcoesDaMesa,
  ) {
    this.app = app;
    this.anel
      .circle(0, 0, TAMANHO_DO_QUADRADO * 0.5)
      .stroke({ width: 3, color: cores.ouroClaro, alpha: 0.9 });
    const larguraDoMundo = cena.largura * TAMANHO_DO_QUADRADO;
    const alturaDoMundo = cena.altura * TAMANHO_DO_QUADRADO;
    this.viewport = new Viewport({
      screenWidth: elemento.clientWidth,
      screenHeight: elemento.clientHeight,
      worldWidth: larguraDoMundo,
      worldHeight: alturaDoMundo,
      events: app.renderer.events,
    });
    this.viewport
      .drag({ mouseButtons: "middle-right" })
      .pinch()
      .wheel()
      .decelerate()
      .clampZoom({ minScale: 0.4, maxScale: 2.5 });
    // O chão responde pela própria câmera: o pixi-viewport separa clique de arrasto.
    this.viewport.on("pointermove", (evento) => {
      const ponto = this.viewport.toWorld(evento.global);
      this.opcoes.aoPassarNoChao(this.quadradoEm(ponto.x, ponto.y));
    });
    this.viewport.on("pointerleave", () => {
      this.opcoes.aoPassarNoChao(null);
    });
    this.viewport.on("clicked", (evento) => {
      if ("button" in evento.event && evento.event.button !== 0) return;
      const quadrado = this.quadradoEm(evento.world.x, evento.world.y);
      const temToken = [...this.tokens.values()].some(
        ({ token }) => token.posicao.x === quadrado.x && token.posicao.y === quadrado.y,
      );
      if (!temToken) this.opcoes.aoClicarChao(quadrado);
    });
    this.viewport.on("moved", () => {
      this.opcoes.aoMoverCamera();
    });
    this.viewport.on("moved-end", () => {
      this.publicarPosicoes();
    });
    app.stage.addChild(this.viewport);

    this.viewport.addChild(this.desenharMapa(cena));
    this.viewport.addChild(this.camadaDeAlcance);
    this.viewport.addChild(this.camadaDoCaminho);
    this.viewport.addChild(this.camadaDosTokens);
    this.viewport.addChild(this.camadaDeEfeitos);
    this.atualizarTokens(cena.tokens);
    this.enquadrar(larguraDoMundo, alturaDoMundo);

    app.renderer.on("resize", (largura: number, altura: number) => {
      this.viewport.resize(largura, altura, larguraDoMundo, alturaDoMundo);
      this.publicarPosicoes();
      this.opcoes.aoMoverCamera();
    });
  }

  /**
   * Mostra o mapa inteiro na área livre do HUD: à direita dos retratos do
   * grupo e abaixo da faixa de iniciativa.
   */
  private enquadrar(largura: number, altura: number): void {
    const margem = { esquerda: 240, topo: 110, direita: 16, baixo: 16 };
    const livreX = Math.max(this.viewport.screenWidth - margem.esquerda - margem.direita, 100);
    const livreY = Math.max(this.viewport.screenHeight - margem.topo - margem.baixo, 100);
    const escala = Math.min(livreX / largura, livreY / altura, 1);
    this.viewport.setZoom(escala, true);
    this.viewport.moveCenter(
      largura / 2 - (margem.esquerda - margem.direita) / 2 / escala,
      altura / 2 - (margem.topo - margem.baixo) / 2 / escala,
    );
    this.publicarPosicoes();
  }

  /** Cria a mesa dentro do elemento. Devolve null se o navegador não tiver WebGL. */
  static async criar(
    elemento: HTMLElement,
    cena: CenaDemo,
    opcoes: OpcoesDaMesa,
  ): Promise<MotorDaMesa | null> {
    const app = new Application();
    try {
      await app.init({
        resizeTo: elemento,
        background: cores.fundo,
        antialias: true,
        autoDensity: true,
        resolution: Math.min(window.devicePixelRatio, 2),
        preference: "webgl",
      });
    } catch {
      return null;
    }
    app.canvas.setAttribute("aria-hidden", "true");
    elemento.appendChild(app.canvas);
    const motor = new MotorDaMesa(app, elemento, cena, opcoes);
    // Espera o primeiro quadro, já no tamanho final, antes de anunciar a mesa pronta.
    await new Promise<void>((resolver) => {
      app.ticker.addOnce(() => {
        resolver();
      });
    });
    app.resize();
    motor.publicarPosicoes();
    elemento.dataset["pronta"] = "sim";
    return motor;
  }

  private desenharMapa(cena: CenaDemo): Container {
    const mapa = new Container();
    const q = TAMANHO_DO_QUADRADO;
    const chao = new Graphics();
    for (const sala of cena.salas) {
      for (let x = sala.x; x < sala.x + sala.largura; x++) {
        for (let y = sala.y; y < sala.y + sala.altura; y++) {
          chao.rect(x * q, y * q, q, q).fill((x + y) % 2 === 0 ? cores.chao : cores.chaoAlternado);
        }
      }
    }
    const grade = new Graphics();
    for (const sala of cena.salas) {
      for (let x = sala.x; x <= sala.x + sala.largura; x++) {
        grade.moveTo(x * q, sala.y * q).lineTo(x * q, (sala.y + sala.altura) * q);
      }
      for (let y = sala.y; y <= sala.y + sala.altura; y++) {
        grade.moveTo(sala.x * q, y * q).lineTo((sala.x + sala.largura) * q, y * q);
      }
    }
    grade.stroke({ width: 1, color: cores.grade, alpha: 0.25 });
    const paredes = new Graphics();
    for (const sala of cena.salas) {
      paredes.rect(sala.x * q, sala.y * q, sala.largura * q, sala.altura * q);
    }
    paredes.stroke({ width: 6, color: cores.parede, alignment: 1 });
    // As passagens entre as salas ficam abertas: pinta o chão por cima das paredes.
    const passagens = new Graphics();
    passagens.rect(15 * q - 4, 6 * q + 3, 8, 3 * q - 6).fill(cores.chao);
    passagens.rect(21 * q - 4, 6 * q + 3, 8, 3 * q - 6).fill(cores.chao);
    mapa.addChild(chao, grade, paredes, passagens);

    // O mapa não muda durante o combate: vira uma textura só, desenhada de uma vez.
    mapa.cacheAsTexture(true);
    return mapa;
  }

  private quadradoEm(x: number, y: number): Quadrado {
    return { x: Math.floor(x / TAMANHO_DO_QUADRADO), y: Math.floor(y / TAMANHO_DO_QUADRADO) };
  }

  /**
   * Cada aparência de token (ícone e lado) vira uma textura uma única vez: com
   * centenas de tokens, desenhar sprites é muito mais leve do que redesenhar
   * círculos e caminhos vetoriais a cada quadro.
   */
  private texturaDoToken(nome: NomeDoIcone, lado: TokenDemo["lado"]): Texture {
    const chave = `${nome}|${lado}`;
    const existente = this.texturasDosTokens.get(chave);
    if (existente !== undefined) return existente;
    const r = TAMANHO_DA_TEXTURA / 2;
    const caminhos = icones[nome].caminhos.map((d) => `<path d="${d}" fill="#e0c283"/>`).join("");
    const contexto = new GraphicsContext().svg(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${caminhos}</svg>`,
    );
    const desenho = new Container();
    const base = new Graphics()
      .circle(r, r, r - 4)
      .fill(cores.pedra)
      .stroke({ width: 7, color: lado === "grupo" ? cores.grupo : cores.inimigo });
    const icone = new Graphics(contexto);
    const ladoDoIcone = TAMANHO_DA_TEXTURA * 0.66;
    icone.scale.set(ladoDoIcone / 512);
    icone.position.set(r - ladoDoIcone / 2, r - ladoDoIcone / 2 - 2);
    desenho.addChild(base, icone);
    const textura = this.app.renderer.generateTexture({ target: desenho, antialias: true });
    desenho.destroy({ children: true });
    contexto.destroy();
    this.texturasDosTokens.set(chave, textura);
    return textura;
  }

  /** Desenha os tokens novos, move os que andaram e atualiza a vida. */
  atualizarTokens(tokens: readonly TokenDemo[]): void {
    const q = TAMANHO_DO_QUADRADO;
    const vistos = new Set<string>();
    for (const token of tokens) {
      vistos.add(token.id);
      let desenho = this.tokens.get(token.id);
      if (desenho === undefined) {
        desenho = this.criarToken(token);
        this.tokens.set(token.id, desenho);
        this.camadaDosTokens.addChild(desenho.raiz);
      }
      desenho.token = token;
      desenho.raiz.position.set(token.posicao.x * q + q / 2, token.posicao.y * q + q / 2);
      desenho.raiz.alpha = token.vida <= 0 ? 0.35 : 1;
      const fracao = token.vidaMaxima > 0 ? token.vida / token.vidaMaxima : 0;
      desenho.vida.width = q * 0.72 * Math.max(fracao, 0);
      desenho.vida.tint = fracao > 0.5 ? cores.grupo : cores.inimigo;
    }
    for (const [id, desenho] of this.tokens) {
      if (!vistos.has(id)) {
        if (this.anel.parent === desenho.raiz) this.anel.removeFromParent();
        desenho.raiz.destroy({ children: true });
        this.tokens.delete(id);
      }
    }
    this.destacarSelecionado(this.selecionado);
    this.publicarPosicoes();
  }

  private criarToken(token: TokenDemo): DesenhoDoToken {
    const q = TAMANHO_DO_QUADRADO;
    const raiz = new Container();
    const corpo = new Sprite(this.texturaDoToken(token.icone, token.lado));
    corpo.anchor.set(0.5);
    corpo.width = q * 0.88;
    corpo.height = q * 0.88;
    const fundoDaVida = new Sprite(Texture.WHITE);
    fundoDaVida.tint = cores.pedra;
    fundoDaVida.position.set(-q * 0.36, q * 0.38);
    fundoDaVida.width = q * 0.72;
    fundoDaVida.height = 5;
    const vida = new Sprite(Texture.WHITE);
    vida.position.set(-q * 0.36, q * 0.38);
    vida.height = 5;
    raiz.addChild(corpo, fundoDaVida, vida);
    raiz.eventMode = "static";
    raiz.cursor = "pointer";
    raiz.on("pointertap", (evento) => {
      evento.stopPropagation();
      this.opcoes.aoClicarToken(token.id);
    });
    return { raiz, vida, token };
  }

  destacarSelecionado(id: string | null): void {
    this.selecionado = id;
    const desenho = id === null ? undefined : this.tokens.get(id);
    this.anel.removeFromParent();
    if (desenho !== undefined) desenho.raiz.addChildAt(this.anel, 0);
  }

  /** Quadrados que o token alcança andando, em azul (como o alcance do HUD do plano). */
  mostrarAlcance(centro: Quadrado | null, quadrados: number, ehChao: (q: Quadrado) => boolean) {
    const q = TAMANHO_DO_QUADRADO;
    this.camadaDeAlcance.clear();
    if (centro === null || quadrados <= 0) return;
    for (let x = centro.x - quadrados; x <= centro.x + quadrados; x++) {
      for (let y = centro.y - quadrados; y <= centro.y + quadrados; y++) {
        if (ehChao({ x, y })) this.camadaDeAlcance.rect(x * q + 1, y * q + 1, q - 2, q - 2);
      }
    }
    this.camadaDeAlcance.fill({ color: cores.magia, alpha: 0.14 });
  }

  /** Linha do movimento até o quadrado, verde se der para ir, vermelha se não. */
  mostrarCaminho(de: Quadrado | null, para: Quadrado | null, possivel: boolean): void {
    const q = TAMANHO_DO_QUADRADO;
    this.camadaDoCaminho.clear();
    if (de === null || para === null) return;
    const cor = possivel ? cores.grupo : cores.inimigo;
    this.camadaDoCaminho
      .moveTo(de.x * q + q / 2, de.y * q + q / 2)
      .lineTo(para.x * q + q / 2, para.y * q + q / 2)
      .stroke({ width: 4, color: cor, alpha: 0.8 })
      .rect(para.x * q + 3, para.y * q + 3, q - 6, q - 6)
      .stroke({ width: 3, color: cor, alpha: 0.9 });
  }

  /** Número que sobe e some sobre o token, como o dano no HUD. */
  numeroFlutuante(id: string, texto: string, cor: "dano" | "erro"): void {
    const desenho = this.tokens.get(id);
    if (desenho === undefined) return;
    const numero = new Text({
      text: texto,
      style: {
        fontFamily: "Cinzel, serif",
        fontSize: 30,
        fontWeight: "700",
        fill: cor === "dano" ? 0xd9615f : cores.ouroClaro,
        stroke: { color: 0x000000, width: 4 },
      },
    });
    numero.anchor.set(0.5);
    numero.position.set(desenho.raiz.x, desenho.raiz.y - TAMANHO_DO_QUADRADO * 0.5);
    this.camadaDeEfeitos.addChild(numero);
    let vida = 60;
    const subir = () => {
      numero.y -= 0.8;
      vida -= 1;
      numero.alpha = Math.min(1, vida / 30);
      if (vida <= 0) {
        this.app.ticker.remove(subir);
        numero.destroy();
      }
    };
    this.app.ticker.add(subir);
  }

  centralizarEm(id: string): void {
    const desenho = this.tokens.get(id);
    if (desenho !== undefined) {
      this.viewport.moveCenter(desenho.raiz.x, desenho.raiz.y);
      this.opcoes.aoMoverCamera();
      this.publicarPosicoes();
    }
  }

  /** Posição do token na tela, relativa ao elemento da mesa. */
  posicaoNaTela(id: string): { x: number; y: number } | null {
    const desenho = this.tokens.get(id);
    if (desenho === undefined) return null;
    const ponto = this.viewport.toScreen(desenho.raiz.x, desenho.raiz.y);
    return { x: ponto.x, y: ponto.y };
  }

  /**
   * Publica as posições na tela num atributo do elemento, para os testes de
   * navegador clicarem nos tokens do canvas.
   */
  publicarPosicoes(): void {
    const posicoes: Record<string, [number, number]> = {};
    for (const id of this.tokens.keys()) {
      const ponto = this.posicaoNaTela(id);
      if (ponto !== null) posicoes[id] = [Math.round(ponto.x), Math.round(ponto.y)];
    }
    this.elemento.dataset["posicoes"] = JSON.stringify(posicoes);
  }

  /** Mede os quadros por segundo durante um intervalo, movendo a câmera. */
  async medirQuadros(ms: number): Promise<number> {
    let quadros = 0;
    const contar = () => {
      quadros += 1;
      this.viewport.x += Math.sin(quadros / 10) * 2;
    };
    this.app.ticker.add(contar);
    await new Promise((resolver) => setTimeout(resolver, ms));
    this.app.ticker.remove(contar);
    return (quadros * 1000) / ms;
  }

  destruir(): void {
    for (const textura of this.texturasDosTokens.values()) textura.destroy(true);
    this.app.destroy(true, { children: true });
  }
}
