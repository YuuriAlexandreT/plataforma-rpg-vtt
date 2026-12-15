import type { NomeDoIcone } from "@vtt/ui";
import { create } from "zustand";
import type { Quadrado } from "./mesa.ts";

/*
 * Editor de cena de DEMONSTRAÇÃO (issue #7, parte 2). O Mestre pinta paredes,
 * põe portas, luzes, objetos e criaturas e cobre partes do mapa com névoa.
 * Tudo fica na memória do navegador; salvar no servidor chega na Etapa 5.
 */

export const ferramentas = [
  "selecionar",
  "paredes",
  "portas",
  "luzes",
  "objetos",
  "criaturas",
  "nevoa",
] as const;
export type Ferramenta = (typeof ferramentas)[number];

export const estadosDePorta = ["fechada", "aberta", "trancada"] as const;
export type EstadoDePorta = (typeof estadosDePorta)[number];

export const coresDeLuz = ["tocha", "magica"] as const;
export type CorDeLuz = (typeof coresDeLuz)[number];

export const tiposDeObjeto = ["bau", "tocha", "corda", "pergaminho"] as const;
export type TipoDeObjeto = (typeof tiposDeObjeto)[number];

/** Criaturas de exemplo que a ferramenta Criaturas põe no mapa. */
export const criaturasDoEditor = {
  goblin: { nome: "Goblin", icone: "goblin", vidaMaxima: 7, ca: 15 },
  lobo: { nome: "Lobo", icone: "lobo", vidaMaxima: 11, ca: 12 },
  esqueleto: { nome: "Esqueleto", icone: "esqueleto", vidaMaxima: 13, ca: 13 },
  aranha: { nome: "Aranha gigante", icone: "aranha", vidaMaxima: 26, ca: 14 },
} as const satisfies Record<
  string,
  { nome: string; icone: NomeDoIcone; vidaMaxima: number; ca: number }
>;
export type TipoDeCriatura = keyof typeof criaturasDoEditor;

interface Base {
  id: string;
  posicao: Quadrado;
}

export type Elemento =
  | (Base & { tipo: "parede" })
  | (Base & { tipo: "porta"; estado: EstadoDePorta })
  | (Base & { tipo: "luz"; raio: number; cor: CorDeLuz })
  | (Base & { tipo: "objeto"; objeto: TipoDeObjeto; nome: string })
  | (Base & {
      tipo: "criatura";
      criatura: TipoDeCriatura;
      nome: string;
      vida: number;
      vidaMaxima: number;
      ca: number;
      oculta: boolean;
    });

export type TipoDeElemento = Elemento["tipo"];

export interface CenaDoEditor {
  nome: string;
  largura: number;
  altura: number;
  elementos: Elemento[];
  /** Quadrados cobertos pela névoa, como "x,y". */
  nevoa: string[];
}

export const RAIO_DE_LUZ = { minimo: 1, maximo: 12 } as const;

export function chaveDo(quadrado: Quadrado): string {
  return `${String(quadrado.x)},${String(quadrado.y)}`;
}

function mesmoLugar(a: Quadrado, b: Quadrado): boolean {
  return a.x === b.x && a.y === b.y;
}

export function dentroDaCena(cena: CenaDoEditor, quadrado: Quadrado): boolean {
  return (
    quadrado.x >= 0 && quadrado.y >= 0 && quadrado.x < cena.largura && quadrado.y < cena.altura
  );
}

/** Elemento no quadrado; se houver mais de um, o que fica por cima. */
export function elementoEm(cena: CenaDoEditor, quadrado: Quadrado): Elemento | undefined {
  return cena.elementos.findLast((elemento) => mesmoLugar(elemento.posicao, quadrado));
}

/** Quantos elementos de cada tipo a cena tem, para a lista do painel. */
export function contagemPorTipo(cena: CenaDoEditor): Record<TipoDeElemento, number> {
  const contagem = { parede: 0, porta: 0, luz: 0, objeto: 0, criatura: 0 };
  for (const elemento of cena.elementos) contagem[elemento.tipo] += 1;
  return contagem;
}

let proximoId = 1;
function novoId(tipo: TipoDeElemento): string {
  return `${tipo}-${String(proximoId++)}`;
}

function paredesDaBorda(largura: number, altura: number): Elemento[] {
  const paredes: Elemento[] = [];
  for (let x = 0; x < largura; x++) {
    for (let y = 0; y < altura; y++) {
      if (x === 0 || y === 0 || x === largura - 1 || y === altura - 1) {
        paredes.push({
          id: `parede-borda-${String(x)}-${String(y)}`,
          tipo: "parede",
          posicao: { x, y },
        });
      }
    }
  }
  return paredes;
}

/** A cripta de exemplo da campanha do Mestre. */
export function cenaInicial(): CenaDoEditor {
  const largura = 22;
  const altura = 14;
  const internas: Elemento[] = [];
  // Parede que separa a antecâmara da cripta, com uma porta no meio.
  for (let y = 1; y < altura - 1; y++) {
    if (y !== 7)
      internas.push({ id: `parede-meio-${String(y)}`, tipo: "parede", posicao: { x: 12, y } });
  }
  return {
    nome: "A Cripta do Rei Esquecido",
    largura,
    altura,
    elementos: [
      ...paredesDaBorda(largura, altura),
      ...internas,
      { id: "porta-cripta", tipo: "porta", posicao: { x: 12, y: 7 }, estado: "trancada" },
      { id: "luz-entrada", tipo: "luz", posicao: { x: 3, y: 3 }, raio: 5, cor: "tocha" },
      { id: "luz-altar", tipo: "luz", posicao: { x: 17, y: 7 }, raio: 4, cor: "magica" },
      {
        id: "objeto-bau",
        tipo: "objeto",
        posicao: { x: 19, y: 3 },
        objeto: "bau",
        nome: "Baú do rei",
      },
      {
        id: "criatura-esqueleto-1",
        tipo: "criatura",
        posicao: { x: 16, y: 5 },
        criatura: "esqueleto",
        nome: "Esqueleto 1",
        vida: 13,
        vidaMaxima: 13,
        ca: 13,
        oculta: true,
      },
      {
        id: "criatura-esqueleto-2",
        tipo: "criatura",
        posicao: { x: 16, y: 9 },
        criatura: "esqueleto",
        nome: "Esqueleto 2",
        vida: 13,
        vidaMaxima: 13,
        ca: 13,
        oculta: true,
      },
    ],
    // A cripta começa escondida dos jogadores.
    nevoa: Array.from({ length: (largura - 13) * altura }, (_, i) =>
      chaveDo({ x: 13 + (i % (largura - 13)), y: Math.floor(i / (largura - 13)) }),
    ),
  };
}

function novoElemento(
  ferramenta: Exclude<Ferramenta, "selecionar" | "nevoa">,
  posicao: Quadrado,
  criatura: TipoDeCriatura,
  cena: CenaDoEditor,
): Elemento {
  switch (ferramenta) {
    case "paredes":
      return { id: novoId("parede"), tipo: "parede", posicao };
    case "portas":
      return { id: novoId("porta"), tipo: "porta", posicao, estado: "fechada" };
    case "luzes":
      return { id: novoId("luz"), tipo: "luz", posicao, raio: 4, cor: "tocha" };
    case "objetos":
      return { id: novoId("objeto"), tipo: "objeto", posicao, objeto: "bau", nome: "Baú" };
    case "criaturas": {
      const modelo = criaturasDoEditor[criatura];
      const iguais = cena.elementos.filter(
        (elemento) => elemento.tipo === "criatura" && elemento.criatura === criatura,
      ).length;
      return {
        id: novoId("criatura"),
        tipo: "criatura",
        posicao,
        criatura,
        nome: `${modelo.nome} ${String(iguais + 1)}`,
        vida: modelo.vidaMaxima,
        vidaMaxima: modelo.vidaMaxima,
        ca: modelo.ca,
        oculta: false,
      };
    }
  }
}

const tipoDaFerramenta = {
  paredes: "parede",
  portas: "porta",
  luzes: "luz",
  objetos: "objeto",
  criaturas: "criatura",
} as const satisfies Record<Exclude<Ferramenta, "selecionar" | "nevoa">, TipoDeElemento>;

/** Partes de um elemento que o painel de propriedades pode mudar. */
export type MudancaDeElemento = Partial<{
  estado: EstadoDePorta;
  raio: number;
  cor: CorDeLuz;
  objeto: TipoDeObjeto;
  nome: string;
  vida: number;
  oculta: boolean;
}>;

interface EstadoDoEditor {
  cena: CenaDoEditor;
  ferramenta: Ferramenta;
  /** Criatura que a ferramenta Criaturas põe no mapa. */
  criatura: TipoDeCriatura;
  selecionado: string | null;
  passado: CenaDoEditor[];
  futuro: CenaDoEditor[];
  escolherFerramenta: (ferramenta: Ferramenta) => void;
  escolherCriatura: (criatura: TipoDeCriatura) => void;
  /** Usa a ferramenta atual no quadrado. Devolve o que aconteceu, para o aviso. */
  aplicar: (quadrado: Quadrado) => ResultadoDoEditor;
  selecionar: (id: string | null) => void;
  alterar: (id: string, mudanca: MudancaDeElemento) => void;
  remover: (id: string) => void;
  desfazer: () => void;
  refazer: () => void;
  reiniciar: () => void;
  /** Põe criaturas nos primeiros quadrados livres (de um encontro do painel). Devolve quantas couberam. */
  adicionarCriaturas: (criaturas: readonly { criatura: TipoDeCriatura; nome: string }[]) => number;
}

export type ResultadoDoEditor =
  | { acao: "nada" }
  | { acao: "selecionou"; id: string }
  | { acao: "pos"; tipo: TipoDeElemento; id: string }
  | { acao: "tirou"; tipo: TipoDeElemento }
  | { acao: "cobriu" | "revelou" };

const LIMITE_DO_HISTORICO = 50;

export const useEditor = create<EstadoDoEditor>((definir, ler) => {
  /** Troca a cena guardando a anterior para o Desfazer. */
  function mudarCena(cena: CenaDoEditor, selecionado = ler().selecionado) {
    const { cena: anterior, passado } = ler();
    definir({
      cena,
      selecionado,
      passado: [...passado, anterior].slice(-LIMITE_DO_HISTORICO),
      futuro: [],
    });
  }

  return {
    cena: cenaInicial(),
    ferramenta: "selecionar",
    criatura: "goblin",
    selecionado: null,
    passado: [],
    futuro: [],
    escolherFerramenta: (ferramenta) => {
      definir({ ferramenta });
    },
    escolherCriatura: (criatura) => {
      definir({ criatura, ferramenta: "criaturas" });
    },
    aplicar: (quadrado) => {
      const { cena, ferramenta, criatura } = ler();
      if (!dentroDaCena(cena, quadrado)) return { acao: "nada" };
      const existente = elementoEm(cena, quadrado);

      if (ferramenta === "selecionar") {
        definir({ selecionado: existente?.id ?? null });
        return existente === undefined
          ? { acao: "nada" }
          : { acao: "selecionou", id: existente.id };
      }

      if (ferramenta === "nevoa") {
        const chave = chaveDo(quadrado);
        const coberto = cena.nevoa.includes(chave);
        mudarCena({
          ...cena,
          nevoa: coberto ? cena.nevoa.filter((item) => item !== chave) : [...cena.nevoa, chave],
        });
        return { acao: coberto ? "revelou" : "cobriu" };
      }

      const tipo = tipoDaFerramenta[ferramenta];
      // Clicar com a mesma ferramenta num elemento do mesmo tipo tira o elemento.
      if (existente?.tipo === tipo) {
        mudarCena(
          { ...cena, elementos: cena.elementos.filter((elemento) => elemento.id !== existente.id) },
          ler().selecionado === existente.id ? null : ler().selecionado,
        );
        return { acao: "tirou", tipo };
      }
      // Um quadrado guarda uma coisa só; a luz pode ficar sobre objetos e criaturas.
      if (existente !== undefined && tipo !== "luz") return { acao: "nada" };
      const elemento = novoElemento(ferramenta, quadrado, criatura, cena);
      mudarCena(
        { ...cena, elementos: [...cena.elementos, elemento] },
        tipo === "parede" ? ler().selecionado : elemento.id,
      );
      return { acao: "pos", tipo, id: elemento.id };
    },
    selecionar: (id) => {
      definir({ selecionado: id });
    },
    alterar: (id, mudanca) => {
      const { cena } = ler();
      const raio =
        mudanca.raio === undefined
          ? undefined
          : Math.min(Math.max(Math.round(mudanca.raio), RAIO_DE_LUZ.minimo), RAIO_DE_LUZ.maximo);
      mudarCena({
        ...cena,
        elementos: cena.elementos.map((elemento) => {
          if (elemento.id !== id) return elemento;
          switch (elemento.tipo) {
            case "porta":
              return { ...elemento, estado: mudanca.estado ?? elemento.estado };
            case "luz":
              return { ...elemento, raio: raio ?? elemento.raio, cor: mudanca.cor ?? elemento.cor };
            case "objeto":
              return {
                ...elemento,
                objeto: mudanca.objeto ?? elemento.objeto,
                nome: mudanca.nome ?? elemento.nome,
              };
            case "criatura":
              return {
                ...elemento,
                nome: mudanca.nome ?? elemento.nome,
                vida:
                  mudanca.vida === undefined
                    ? elemento.vida
                    : Math.min(Math.max(Math.round(mudanca.vida), 0), elemento.vidaMaxima),
                oculta: mudanca.oculta ?? elemento.oculta,
              };
            case "parede":
              return elemento;
          }
        }),
      });
    },
    remover: (id) => {
      const { cena, selecionado } = ler();
      mudarCena(
        { ...cena, elementos: cena.elementos.filter((elemento) => elemento.id !== id) },
        selecionado === id ? null : selecionado,
      );
    },
    desfazer: () => {
      const { passado, futuro, cena, selecionado } = ler();
      const anterior = passado.at(-1);
      if (anterior === undefined) return;
      definir({
        cena: anterior,
        passado: passado.slice(0, -1),
        futuro: [cena, ...futuro],
        selecionado: anterior.elementos.some((elemento) => elemento.id === selecionado)
          ? selecionado
          : null,
      });
    },
    refazer: () => {
      const { passado, futuro, cena, selecionado } = ler();
      const proxima = futuro[0];
      if (proxima === undefined) return;
      definir({
        cena: proxima,
        passado: [...passado, cena],
        futuro: futuro.slice(1),
        selecionado: proxima.elementos.some((elemento) => elemento.id === selecionado)
          ? selecionado
          : null,
      });
    },
    adicionarCriaturas: (criaturas) => {
      const { cena } = ler();
      const ocupados = new Set(cena.elementos.map((elemento) => chaveDo(elemento.posicao)));
      const livres: Quadrado[] = [];
      for (let y = 1; y < cena.altura - 1; y++) {
        for (let x = 1; x < cena.largura - 1; x++) {
          if (!ocupados.has(chaveDo({ x, y }))) livres.push({ x, y });
        }
      }
      const novas: Elemento[] = criaturas.slice(0, livres.length).map(({ criatura, nome }, i) => {
        const modelo = criaturasDoEditor[criatura];
        return {
          id: novoId("criatura"),
          tipo: "criatura",
          posicao: livres[i] ?? { x: 1, y: 1 },
          criatura,
          nome,
          vida: modelo.vidaMaxima,
          vidaMaxima: modelo.vidaMaxima,
          ca: modelo.ca,
          oculta: true,
        };
      });
      if (novas.length > 0) mudarCena({ ...cena, elementos: [...cena.elementos, ...novas] }, null);
      return novas.length;
    },
    reiniciar: () => {
      definir({
        cena: cenaInicial(),
        ferramenta: "selecionar",
        criatura: "goblin",
        selecionado: null,
        passado: [],
        futuro: [],
      });
    },
  };
});
