import { Application, Container, Graphics, Sprite, Text, Texture } from "pixi.js";
import { Viewport } from "pixi-viewport";
import {
  cores,
  criarAplicacao,
  esperarPrimeiroQuadro,
  TAMANHO_DO_QUADRADO,
  TexturasDeIcones,
} from "./comum.ts";
import type { CenaDemo, Quadrado, Sala, TokenDemo } from "../demo/mesa.ts";

/*
 * Camada da mesa em PixiJS, fora do React (como pede a seção 6 do plano).
 * O React manda o estado da cena; a mesa desenha e avisa cliques e passagens
 * do mouse. Na Etapa 5 ganha paredes de verdade, visão e névoa.
 */

export { TAMANHO_DO_QUADRADO } from "./comum.ts";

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
  private readonly camadaDaNevoa = new Graphics({ visible: false });
  private readonly camadaDeEfeitos = new Container();
  private readonly tokens = new Map<string, DesenhoDoToken>();
  private readonly texturas: TexturasDeIcones;
  /** Um só anel dourado, que acompanha o token selecionado. */
  private readonly anel = new Graphics();
  private selecionado: string | null = null;
  private observador: ResizeObserver | null = null;

  private constructor(
    app: Application,
    private readonly elemento: HTMLElement,
    cena: CenaDemo,
    private readonly opcoes: OpcoesDaMesa,
  ) {
    this.app = app;
    this.texturas = new TexturasDeIcones(app.renderer);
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
    this.viewport.addChild(this.camadaDaNevoa);
    this.viewport.addChild(this.camadaDeEfeitos);
    this.atualizarTokens(cena.tokens);
    this.enquadrar(larguraDoMundo, alturaDoMundo);

    // O Pixi só acompanha a janela; o painel da direita recolhe e abre sem mudar a janela.
    if (typeof ResizeObserver !== "undefined") {
      this.observador = new ResizeObserver(() => {
        app.queueResize();
      });
      this.observador.observe(elemento);
    }

    app.renderer.on("resize", (largura: number, altura: number) => {
      this.viewport.resize(largura, altura, larguraDoMundo, alturaDoMundo);
      this.publicarPosicoes();
      this.opcoes.aoMoverCamera();
    });
  }

  /**
   * Mostra o mapa inteiro na área livre: o grupo e o painel ficam em colunas
   * fora do mapa, e só a faixa de iniciativa fica por cima, no topo.
   */
  private enquadrar(largura: number, altura: number): void {
    const margem = { esquerda: 16, topo: 110, direita: 16, baixo: 16 };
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
    const app = await criarAplicacao(elemento);
    if (app === null) return null;
    const motor = new MotorDaMesa(app, elemento, cena, opcoes);
    await esperarPrimeiroQuadro(app);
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
      desenho.raiz.alpha = token.vida <= 0 ? 0.35 : token.oculto === true ? 0.45 : 1;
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
    const corpo = new Sprite(
      token.lado === "grupo"
        ? this.texturas.token(token.icone, cores.grupo, "redonda")
        : this.texturas.token(token.icone, cores.inimigo, "quadrada"),
    );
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

  /** Cobre as salas na névoa; o Mestre as vê através dela (transparência menor). */
  mostrarNevoa(cobertas: readonly Sala[], paraOMestre: boolean): void {
    const q = TAMANHO_DO_QUADRADO;
    this.camadaDaNevoa.clear();
    for (const sala of cobertas) {
      this.camadaDaNevoa.rect(sala.x * q, sala.y * q, sala.largura * q, sala.altura * q);
    }
    if (cobertas.length > 0) {
      this.camadaDaNevoa.fill({ color: cores.fundo, alpha: paraOMestre ? 0.6 : 1 });
    }
    // Sem névoa, a camada sai do desenho (a mesa do jogador não paga nada por ela).
    this.camadaDaNevoa.visible = cobertas.length > 0;
    this.elemento.dataset["nevoa"] = String(cobertas.length);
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
    this.observador?.disconnect();
    this.texturas.destruir();
    this.app.destroy(true, { children: true });
  }
}
