import {
  Application,
  Container,
  Graphics,
  GraphicsContext,
  type Renderer,
  type Texture,
} from "pixi.js";
import { TAMANHO_DO_QUADRADO, type CaminhosDoIcone } from "../contratos.js";

/* Peças comuns à mesa de jogo e ao editor de cena, ambos em PixiJS. */

export { TAMANHO_DO_QUADRADO };
/** Lado, em pixels, das texturas de ícones (nítidas até o zoom máximo). */
const TAMANHO_DA_TEXTURA = 128;

export const cores = {
  fundo: 0x0b0908,
  chao: 0x2a231d,
  chaoAlternado: 0x2e2620,
  grade: 0x8a6d35,
  parede: 0x5a4630,
  paredeClara: 0x77603f,
  madeira: 0x7a4f2a,
  grupo: 0x4c9a5b,
  inimigo: 0xb23a3a,
  ouro: 0xc9a45c,
  ouroClaro: 0xe0c283,
  magia: 0x4f7dd1,
  magiaClara: 0x86a8e6,
  tocha: 0xe8a33d,
  pedra: 0x14110f,
};

/** Cria a aplicação PixiJS dentro do elemento. Devolve null se não houver WebGL. */
export async function criarAplicacao(elemento: HTMLElement): Promise<Application | null> {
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
  return app;
}

/** Espera o primeiro quadro desenhado, já no tamanho final do elemento. */
export async function esperarPrimeiroQuadro(app: Application): Promise<void> {
  await new Promise<void>((resolver) => {
    app.ticker.addOnce(() => {
      resolver();
    });
  });
  app.resize();
}

function contextoDoIcone(
  caminhosDoIcone: CaminhosDoIcone,
  nome: string,
  cor: string,
): GraphicsContext {
  const caminhos = caminhosDoIcone(nome)
    .map((d) => `<path d="${d}" fill="${cor}"/>`)
    .join("");
  return new GraphicsContext().svg(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${caminhos}</svg>`,
  );
}

/**
 * Cada ícone vira uma textura uma única vez: com centenas de peças no mapa,
 * desenhar sprites é muito mais leve do que redesenhar caminhos vetoriais a cada quadro.
 */
export class TexturasDeIcones {
  private readonly texturas = new Map<string, Texture>();

  constructor(
    private readonly renderer: Renderer,
    private readonly caminhosDoIcone: CaminhosDoIcone,
  ) {}

  /**
   * Token: fundo escuro, borda colorida e o ícone dourado. A forma também
   * separa os lados (redondo para o grupo, quadrado para os adversários),
   * para a cor não ser o único sinal.
   */
  token(nome: string, corDaBorda: number, forma: "redonda" | "quadrada" = "redonda"): Texture {
    return this.guardar(`token|${nome}|${String(corDaBorda)}|${forma}`, () => {
      const r = TAMANHO_DA_TEXTURA / 2;
      const desenho = new Container();
      const base = (
        forma === "redonda"
          ? new Graphics().circle(r, r, r - 4)
          : new Graphics().roundRect(6, 6, TAMANHO_DA_TEXTURA - 12, TAMANHO_DA_TEXTURA - 12, 10)
      )
        .fill(cores.pedra)
        .stroke({ width: 7, color: corDaBorda });
      const icone = new Graphics(contextoDoIcone(this.caminhosDoIcone, nome, "#e0c283"));
      const lado = TAMANHO_DA_TEXTURA * 0.66;
      icone.scale.set(lado / 512);
      icone.position.set(r - lado / 2, r - lado / 2 - 2);
      desenho.addChild(base, icone);
      return desenho;
    });
  }

  /** Só o ícone, sem fundo, na cor dada. */
  icone(nome: string, cor = "#e0c283"): Texture {
    return this.guardar(`icone|${nome}|${cor}`, () => {
      const icone = new Graphics(contextoDoIcone(this.caminhosDoIcone, nome, cor));
      icone.scale.set(TAMANHO_DA_TEXTURA / 512);
      return icone;
    });
  }

  destruir(): void {
    for (const textura of this.texturas.values()) textura.destroy(true);
    this.texturas.clear();
  }

  private guardar(chave: string, desenhar: () => Container): Texture {
    const existente = this.texturas.get(chave);
    if (existente !== undefined) return existente;
    const desenho = desenhar();
    const textura = this.renderer.generateTexture({ target: desenho, antialias: true });
    desenho.destroy({ children: true, context: true });
    this.texturas.set(chave, textura);
    return textura;
  }
}
