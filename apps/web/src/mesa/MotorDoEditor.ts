import type { NomeDoIcone } from "@vtt/ui";
import { type Application, Container, Graphics, Sprite } from "pixi.js";
import { Viewport } from "pixi-viewport";
import {
  criaturasDoEditor,
  type CenaDoEditor,
  type Elemento,
  type TipoDeObjeto,
} from "../demo/editor.ts";
import type { Quadrado } from "../demo/mesa.ts";
import {
  cores,
  criarAplicacao,
  esperarPrimeiroQuadro,
  TAMANHO_DO_QUADRADO,
  TexturasDeIcones,
} from "./comum.ts";

/*
 * Editor de cena em PixiJS, fora do React como a mesa. O React manda a cena
 * e a ferramenta; o editor desenha e avisa em que quadrado o Mestre clicou.
 */

export interface OpcoesDoEditor {
  aoClicar: (quadrado: Quadrado) => void;
  aoPassar: (quadrado: Quadrado | null) => void;
}

const iconeDoObjeto: Record<TipoDeObjeto, NomeDoIcone> = {
  bau: "bau",
  tocha: "tocha",
  corda: "corda",
  pergaminho: "pergaminho",
};

export class MotorDoEditor {
  private readonly viewport: Viewport;
  private readonly texturas: TexturasDeIcones;
  private readonly chao = new Graphics();
  private readonly luzes = new Graphics();
  private readonly construcoes = new Graphics();
  private readonly pecas = new Container();
  private readonly nevoa = new Graphics();
  private readonly destaque = new Graphics();
  private readonly cursor = new Graphics();
  private tamanho = { largura: 0, altura: 0 };

  private constructor(
    private readonly app: Application,
    private readonly elemento: HTMLElement,
    cena: CenaDoEditor,
    private readonly opcoes: OpcoesDoEditor,
  ) {
    this.texturas = new TexturasDeIcones(app.renderer);
    this.viewport = new Viewport({
      screenWidth: elemento.clientWidth,
      screenHeight: elemento.clientHeight,
      worldWidth: cena.largura * TAMANHO_DO_QUADRADO,
      worldHeight: cena.altura * TAMANHO_DO_QUADRADO,
      events: app.renderer.events,
    });
    this.viewport
      .drag({ mouseButtons: "middle-right" })
      .pinch()
      .wheel()
      .decelerate()
      .clampZoom({ minScale: 0.4, maxScale: 2.5 });
    this.viewport.on("pointermove", (evento) => {
      const ponto = this.viewport.toWorld(evento.global);
      const quadrado = this.quadradoEm(ponto.x, ponto.y);
      this.mostrarCursor(quadrado);
      this.opcoes.aoPassar(quadrado);
    });
    this.viewport.on("pointerleave", () => {
      this.mostrarCursor(null);
      this.opcoes.aoPassar(null);
    });
    this.viewport.on("clicked", (evento) => {
      if ("button" in evento.event && evento.event.button !== 0) return;
      this.opcoes.aoClicar(this.quadradoEm(evento.world.x, evento.world.y));
    });
    app.stage.addChild(this.viewport);
    this.viewport.addChild(
      this.chao,
      this.luzes,
      this.construcoes,
      this.pecas,
      this.nevoa,
      this.destaque,
      this.cursor,
    );
    this.desenhar(cena, null);
    this.enquadrar();
    app.renderer.on("resize", (largura: number, altura: number) => {
      this.viewport.resize(largura, altura);
    });
  }

  static async criar(
    elemento: HTMLElement,
    cena: CenaDoEditor,
    opcoes: OpcoesDoEditor,
  ): Promise<MotorDoEditor | null> {
    const app = await criarAplicacao(elemento);
    if (app === null) return null;
    const motor = new MotorDoEditor(app, elemento, cena, opcoes);
    await esperarPrimeiroQuadro(app);
    motor.enquadrar();
    elemento.dataset["pronta"] = "sim";
    return motor;
  }

  /** Mostra a cena inteira na área do mapa. */
  private enquadrar(): void {
    const { largura, altura } = this.tamanho;
    const margem = 24;
    const escala = Math.min(
      (this.viewport.screenWidth - margem * 2) / largura,
      (this.viewport.screenHeight - margem * 2) / altura,
      1.2,
    );
    this.viewport.setZoom(escala, true);
    this.viewport.moveCenter(largura / 2, altura / 2);
    this.publicarGeometria();
  }

  /**
   * Publica, num atributo do elemento, onde fica o quadrado (0, 0) na tela e o
   * tamanho de um quadrado, para os testes de navegador clicarem no mapa.
   */
  private publicarGeometria(): void {
    const origem = this.viewport.toScreen(0, 0);
    this.elemento.dataset["geometria"] = JSON.stringify({
      x: Math.round(origem.x),
      y: Math.round(origem.y),
      quadrado: TAMANHO_DO_QUADRADO * this.viewport.scale.x,
    });
  }

  private quadradoEm(x: number, y: number): Quadrado {
    return { x: Math.floor(x / TAMANHO_DO_QUADRADO), y: Math.floor(y / TAMANHO_DO_QUADRADO) };
  }

  private mostrarCursor(quadrado: Quadrado | null): void {
    const q = TAMANHO_DO_QUADRADO;
    this.cursor.clear();
    if (quadrado === null) return;
    const { largura, altura } = this.tamanho;
    if (quadrado.x < 0 || quadrado.y < 0 || quadrado.x * q >= largura || quadrado.y * q >= altura) {
      return;
    }
    this.cursor
      .rect(quadrado.x * q + 2, quadrado.y * q + 2, q - 4, q - 4)
      .stroke({ width: 2, color: cores.ouroClaro, alpha: 0.7 });
  }

  /** Redesenha a cena; ela é pequena, então redesenhar tudo é simples e rápido. */
  desenhar(cena: CenaDoEditor, selecionado: string | null): void {
    const q = TAMANHO_DO_QUADRADO;
    this.tamanho = { largura: cena.largura * q, altura: cena.altura * q };

    this.chao.clear();
    for (let x = 0; x < cena.largura; x++) {
      for (let y = 0; y < cena.altura; y++) {
        this.chao
          .rect(x * q, y * q, q, q)
          .fill((x + y) % 2 === 0 ? cores.chao : cores.chaoAlternado);
      }
    }
    for (let x = 0; x <= cena.largura; x++)
      this.chao.moveTo(x * q, 0).lineTo(x * q, cena.altura * q);
    for (let y = 0; y <= cena.altura; y++)
      this.chao.moveTo(0, y * q).lineTo(cena.largura * q, y * q);
    this.chao.stroke({ width: 1, color: cores.grade, alpha: 0.25 });

    this.luzes.clear();
    this.construcoes.clear();
    for (const peca of this.pecas.removeChildren()) peca.destroy();

    for (const elemento of cena.elementos) this.desenharElemento(elemento);

    this.nevoa.clear();
    for (const chave of cena.nevoa) {
      const [x = 0, y = 0] = chave.split(",").map(Number);
      this.nevoa.rect(x * q, y * q, q, q);
    }
    // O Mestre vê através da névoa; o tom azulado mostra o que os jogadores não veem.
    this.nevoa.fill({ color: 0x0c1220, alpha: 0.6 });

    this.destaque.clear();
    const escolhido = cena.elementos.find((elemento) => elemento.id === selecionado);
    if (escolhido !== undefined) {
      const { x, y } = escolhido.posicao;
      this.destaque.rect(x * q, y * q, q, q).stroke({ width: 3, color: cores.ouroClaro });
      if (escolhido.tipo === "luz") {
        this.destaque
          .circle(x * q + q / 2, y * q + q / 2, escolhido.raio * q)
          .stroke({ width: 2, color: cores.ouroClaro, alpha: 0.6 });
      }
    }
  }

  private desenharElemento(elemento: Elemento): void {
    const q = TAMANHO_DO_QUADRADO;
    const { x, y } = elemento.posicao;
    const cx = x * q + q / 2;
    const cy = y * q + q / 2;
    switch (elemento.tipo) {
      case "parede":
        this.construcoes
          .rect(x * q, y * q, q, q)
          .fill(cores.parede)
          .rect(x * q + 6, y * q + 6, q - 12, q - 12)
          .stroke({ width: 2, color: cores.paredeClara, alpha: 0.5 });
        break;
      case "porta": {
        const cor =
          elemento.estado === "aberta"
            ? cores.grupo
            : elemento.estado === "trancada"
              ? cores.inimigo
              : cores.madeira;
        this.construcoes
          .rect(x * q, y * q, q, q)
          .fill(cores.chao)
          .rect(x * q + 6, y * q + q * 0.3, q - 12, q * 0.4)
          .fill(
            elemento.estado === "aberta" ? { color: cores.madeira, alpha: 0.35 } : cores.madeira,
          )
          .stroke({ width: 3, color: cor });
        break;
      }
      case "luz": {
        const cor = elemento.cor === "tocha" ? cores.tocha : cores.magiaClara;
        // Anéis cada vez mais fracos fazem as vezes de um brilho suave.
        for (let anel = 4; anel >= 1; anel--) {
          this.luzes
            .circle(cx, cy, (elemento.raio * q * anel) / 4)
            .fill({ color: cor, alpha: 0.05 });
        }
        this.luzes.circle(cx, cy, q * 0.14).fill(cor);
        break;
      }
      case "objeto": {
        const sprite = new Sprite(this.texturas.icone(iconeDoObjeto[elemento.objeto]));
        sprite.anchor.set(0.5);
        sprite.width = q * 0.7;
        sprite.height = q * 0.7;
        sprite.position.set(cx, cy);
        this.pecas.addChild(sprite);
        break;
      }
      case "criatura": {
        const sprite = new Sprite(
          this.texturas.token(
            criaturasDoEditor[elemento.criatura].icone,
            cores.inimigo,
            "quadrada",
          ),
        );
        sprite.anchor.set(0.5);
        sprite.width = q * 0.88;
        sprite.height = q * 0.88;
        sprite.position.set(cx, cy);
        // Criatura escondida dos jogadores fica translúcida para o Mestre.
        sprite.alpha = elemento.oculta ? 0.5 : 1;
        this.pecas.addChild(sprite);
        break;
      }
    }
  }

  destruir(): void {
    this.texturas.destruir();
    this.app.destroy(true, { children: true });
  }
}
