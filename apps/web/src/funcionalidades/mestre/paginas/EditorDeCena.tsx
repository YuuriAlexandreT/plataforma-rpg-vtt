import { Link } from "@tanstack/react-router";
import {
  Botao,
  CaixaDeMarcacao,
  CampoDeSelecao,
  CampoDeTexto,
  cn,
  Deslizante,
  Dica,
  GrupoDeOpcoes,
  Icone,
  type NomeDoIcone,
} from "@vtt/ui";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { CampanhaDemo } from "../../nucleo/demo/campanhas.ts";
import {
  contagemPorTipo,
  coresDeLuz,
  criaturasDoEditor,
  estadosDePorta,
  ferramentas,
  RAIO_DE_LUZ,
  tiposDeObjeto,
  useEditor,
  type Elemento,
  type Ferramenta,
  type ResultadoDoEditor,
  type TipoDeCriatura,
} from "../estado/editor.ts";
import type { Quadrado } from "@vtt/protocol";
import { METROS_POR_QUADRADO } from "@vtt/rules-5e";
import type { MotorDoEditor } from "../motor/MotorDoEditor.ts";

const iconeDaFerramenta: Record<Ferramenta, NomeDoIcone> = {
  selecionar: "selecionar",
  paredes: "parede",
  portas: "porta",
  luzes: "luz",
  objetos: "bau",
  criaturas: "goblin",
  nevoa: "nevoa",
};

/** Atalhos de teclado: 1 a 7, na ordem da barra. */
/** Metros com vírgula decimal, como "7,5". */
function useMetros() {
  const { i18n } = useTranslation();
  const formato = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 });
  return (quadrados: number) => formato.format(quadrados * METROS_POR_QUADRADO);
}

const atalhos = Object.fromEntries(ferramentas.map((ferramenta, i) => [String(i + 1), ferramenta]));

/**
 * Editor de cena do Mestre (issue #7, parte 2): barra de ferramentas à
 * esquerda, mapa em PixiJS no meio e painel de propriedades à direita.
 */
export function EditorDeCena({ campanha }: { campanha: CampanhaDemo }) {
  const { t } = useTranslation();
  const elementoDoMapa = useRef<HTMLDivElement>(null);
  const motor = useRef<MotorDoEditor | null>(null);
  const [semWebgl, setSemWebgl] = useState(false);
  const [motorPronto, setMotorPronto] = useState(false);
  const [aviso, setAviso] = useState("");
  const [sobOMouse, setSobOMouse] = useState<Quadrado | null>(null);
  const cena = useEditor((estado) => estado.cena);
  const selecionado = useEditor((estado) => estado.selecionado);
  const ferramenta = useEditor((estado) => estado.ferramenta);
  const podeDesfazer = useEditor((estado) => estado.passado.length > 0);
  const podeRefazer = useEditor((estado) => estado.futuro.length > 0);

  function anunciar(resultado: ResultadoDoEditor, quadrado: Quadrado) {
    const onde = { x: quadrado.x, y: quadrado.y };
    switch (resultado.acao) {
      case "pos":
        setAviso(t(`editor.avisos.pos.${resultado.tipo}`, onde));
        break;
      case "tirou":
        setAviso(t(`editor.avisos.tirou.${resultado.tipo}`, onde));
        break;
      case "cobriu":
      case "revelou":
        setAviso(t(`editor.avisos.${resultado.acao}`, onde));
        break;
      case "selecionou":
      case "nada":
        break;
    }
  }
  const anunciarRef = useRef(anunciar);
  useEffect(() => {
    anunciarRef.current = anunciar;
  });

  // Cria o editor PixiJS; a biblioteca só carrega nesta tela.
  useEffect(() => {
    const elemento = elementoDoMapa.current;
    if (elemento === null) return;
    let cancelado = false;
    void import("../motor/MotorDoEditor.ts").then(async ({ MotorDoEditor }) => {
      const { cena: cenaAtual } = useEditor.getState();
      const criado = await MotorDoEditor.criar(elemento, cenaAtual, {
        aoClicar: (quadrado) => {
          anunciarRef.current(useEditor.getState().aplicar(quadrado), quadrado);
        },
        aoPassar: setSobOMouse,
      });
      if (cancelado) {
        criado?.destruir();
        return;
      }
      if (criado === null) setSemWebgl(true);
      motor.current = criado;
      setMotorPronto(criado !== null);
    });
    return () => {
      cancelado = true;
      motor.current?.destruir();
      motor.current = null;
      setMotorPronto(false);
    };
  }, []);

  useEffect(() => {
    motor.current?.desenhar(cena, selecionado);
  }, [cena, selecionado, motorPronto]);

  // Atalhos: 1 a 7 trocam a ferramenta; Ctrl+Z desfaz; Ctrl+Shift+Z ou Ctrl+Y refaz.
  useEffect(() => {
    function aoTeclar(evento: KeyboardEvent) {
      const alvo = evento.target;
      if (alvo instanceof HTMLInputElement || alvo instanceof HTMLSelectElement) return;
      const estado = useEditor.getState();
      const comando = evento.ctrlKey || evento.metaKey;
      if (comando && evento.key.toLowerCase() === "z") {
        evento.preventDefault();
        if (evento.shiftKey) estado.refazer();
        else estado.desfazer();
      } else if (comando && evento.key.toLowerCase() === "y") {
        evento.preventDefault();
        estado.refazer();
      } else if (!comando && !evento.altKey && atalhos[evento.key] !== undefined) {
        estado.escolherFerramenta(atalhos[evento.key] as Ferramenta);
      } else if (evento.key === "Escape") {
        estado.selecionar(null);
      }
    }
    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.removeEventListener("keydown", aoTeclar);
    };
  }, []);

  const elementoSelecionado = cena.elementos.find((elemento) => elemento.id === selecionado);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-pedra text-pergaminho">
      <p className="bg-magia/20 px-4 py-1 text-center text-xs">{t("editor.demo")}</p>
      <header className="flex items-center gap-4 border-b border-ouro-escuro bg-couro px-4 py-2">
        <Link
          to="/campanhas/$id"
          params={{ id: campanha.id }}
          className="text-sm text-pergaminho-suave underline hover:text-ouro-claro"
        >
          {t("editor.voltar")}
        </Link>
        <h1 className="flex-1 font-titulo text-2xl text-ouro">
          {t("editor.titulo")}{" "}
          <span data-sem-traducao className="text-pergaminho-suave">
            {cena.nome}
          </span>
        </h1>
        <Botao
          tamanho="pequeno"
          variante="secundario"
          disabled={!podeDesfazer}
          onClick={() => {
            useEditor.getState().desfazer();
          }}
        >
          {t("editor.desfazer")}
        </Botao>
        <Botao
          tamanho="pequeno"
          variante="secundario"
          disabled={!podeRefazer}
          onClick={() => {
            useEditor.getState().refazer();
          }}
        >
          {t("editor.refazer")}
        </Botao>
      </header>

      <div className="flex min-h-0 flex-1">
        <BarraDeFerramentas />
        <main className="relative min-w-0 flex-1">
          <h2 className="sr-only">{t("editor.mapa")}</h2>
          <div
            ref={elementoDoMapa}
            data-testid="editor"
            className={cn("absolute inset-0", ferramenta !== "selecionar" && "cursor-crosshair")}
          />
          {semWebgl && (
            <p className="absolute inset-x-0 top-1/2 text-center text-pergaminho-suave">
              {t("mesa.semWebgl")}
            </p>
          )}
          <p className="pointer-events-none absolute bottom-2 left-2 rounded-sm bg-pedra/90 px-2 py-1 text-xs text-pergaminho-suave">
            {sobOMouse === null
              ? t("editor.dicaDoMapa")
              : t("editor.coordenadas", { x: sobOMouse.x, y: sobOMouse.y })}
          </p>
          <p role="status" className="sr-only">
            {aviso}
          </p>
        </main>
        <aside
          aria-label={t("editor.propriedades")}
          className="flex w-80 shrink-0 flex-col gap-4 overflow-y-auto border-l border-ouro-escuro bg-couro p-4"
        >
          {elementoSelecionado === undefined ? (
            <ResumoDaCena />
          ) : (
            <PropriedadesDoElemento elemento={elementoSelecionado} />
          )}
        </aside>
      </div>
    </div>
  );
}

function BarraDeFerramentas() {
  const { t } = useTranslation();
  const ferramenta = useEditor((estado) => estado.ferramenta);
  const criatura = useEditor((estado) => estado.criatura);
  const escolher = useEditor((estado) => estado.escolherFerramenta);
  const escolherCriatura = useEditor((estado) => estado.escolherCriatura);
  return (
    <nav
      aria-label={t("editor.ferramentas.rotulo")}
      className="flex w-20 shrink-0 flex-col items-center gap-2 border-r border-ouro-escuro bg-couro py-3"
    >
      <ul className="flex flex-col gap-2">
        {ferramentas.map((item, indice) => (
          <li key={item}>
            <Dica
              conteudo={t("editor.ferramentas.atalho", {
                nome: t(`editor.ferramentas.${item}`),
                tecla: indice + 1,
              })}
              lado="right"
            >
              <button
                type="button"
                aria-pressed={ferramenta === item}
                onClick={() => {
                  escolher(item);
                }}
                className={cn(
                  "flex h-16 w-[4.5rem] flex-col items-center justify-center gap-0.5 rounded-sm border-2 bg-pedra text-xs",
                  "hover:border-ouro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
                  ferramenta === item ? "border-ouro-claro bg-couro-claro" : "border-ouro-escuro",
                )}
              >
                <Icone nome={iconeDaFerramenta[item]} className="size-6 text-ouro-claro" />
                {t(`editor.ferramentas.${item}`)}
              </button>
            </Dica>
          </li>
        ))}
      </ul>
      {ferramenta === "criaturas" && (
        <fieldset className="mt-2 flex flex-col items-center gap-1 border-t border-ouro-escuro pt-2">
          <legend className="sr-only">{t("editor.qualCriatura")}</legend>
          {(Object.keys(criaturasDoEditor) as TipoDeCriatura[]).map((tipo) => (
            <Dica key={tipo} conteudo={criaturasDoEditor[tipo].nome} lado="right">
              <button
                type="button"
                aria-pressed={criatura === tipo}
                aria-label={criaturasDoEditor[tipo].nome}
                data-sem-traducao
                onClick={() => {
                  escolherCriatura(tipo);
                }}
                className={cn(
                  "flex size-10 items-center justify-center rounded-full border-2 bg-pedra",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
                  criatura === tipo ? "border-vida-clara" : "border-ouro-escuro",
                )}
              >
                <Icone nome={criaturasDoEditor[tipo].icone} className="size-6 text-ouro-claro" />
              </button>
            </Dica>
          ))}
        </fieldset>
      )}
    </nav>
  );
}

function ResumoDaCena() {
  const { t } = useTranslation();
  const cena = useEditor((estado) => estado.cena);
  const ferramenta = useEditor((estado) => estado.ferramenta);
  const reiniciar = useEditor((estado) => estado.reiniciar);
  const contagem = contagemPorTipo(cena);
  const metros = useMetros();
  return (
    <>
      <section className="flex flex-col gap-2">
        <h2 className="font-semibold text-lg text-ouro">{t(`editor.ferramentas.${ferramenta}`)}</h2>
        <p className="text-sm text-pergaminho-suave">{t(`editor.ajuda.${ferramenta}`)}</p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="font-semibold text-lg text-ouro">{t("editor.resumo.titulo")}</h2>
        <p className="text-sm">
          {t("editor.resumo.tamanho", {
            largura: cena.largura,
            altura: cena.altura,
            metrosLargura: metros(cena.largura),
            metrosAltura: metros(cena.altura),
          })}
        </p>
        <ul className="flex flex-col gap-1 text-sm">
          {(Object.keys(contagem) as (keyof typeof contagem)[]).map((tipo) => (
            <li key={tipo}>{t(`editor.resumo.${tipo}`, { count: contagem[tipo] })}</li>
          ))}
          <li>{t("editor.resumo.nevoa", { count: cena.nevoa.length })}</li>
        </ul>
      </section>
      <Botao variante="secundario" tamanho="pequeno" className="self-start" onClick={reiniciar}>
        {t("editor.reiniciar")}
      </Botao>
    </>
  );
}

function Campo({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-3">{children}</div>;
}

function PropriedadesDoElemento({ elemento }: { elemento: Elemento }) {
  const { t } = useTranslation();
  const alterar = useEditor((estado) => estado.alterar);
  const remover = useEditor((estado) => estado.remover);
  const selecionar = useEditor((estado) => estado.selecionar);
  const metros = useMetros();
  const mudar = (mudanca: Parameters<typeof alterar>[1]) => {
    alterar(elemento.id, mudanca);
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-semibold text-lg text-ouro">{t(`editor.tipos.${elemento.tipo}`)}</h2>
          <p className="text-xs text-pergaminho-suave">
            {t("editor.coordenadas", { x: elemento.posicao.x, y: elemento.posicao.y })}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            selecionar(null);
          }}
          className="text-sm text-pergaminho-suave underline hover:text-ouro-claro"
        >
          {t("editor.fecharPropriedades")}
        </button>
      </div>

      {elemento.tipo === "porta" && (
        <GrupoDeOpcoes
          rotulo={t("editor.porta.estado")}
          opcoes={estadosDePorta.map((estado) => ({
            valor: estado,
            rotulo: t(`editor.porta.${estado}`),
          }))}
          valor={elemento.estado}
          aoMudar={(estado) => {
            mudar({ estado });
          }}
        />
      )}

      {elemento.tipo === "luz" && (
        <Campo>
          <Deslizante
            rotulo={t("editor.luz.raio")}
            valor={elemento.raio}
            minimo={RAIO_DE_LUZ.minimo}
            maximo={RAIO_DE_LUZ.maximo}
            formatar={(raio) => t("editor.luz.metros", { metros: metros(raio) })}
            aoMudar={(raio) => {
              mudar({ raio });
            }}
          />
          <GrupoDeOpcoes
            rotulo={t("editor.luz.cor")}
            opcoes={coresDeLuz.map((cor) => ({ valor: cor, rotulo: t(`editor.luz.${cor}`) }))}
            valor={elemento.cor}
            aoMudar={(cor) => {
              mudar({ cor });
            }}
          />
        </Campo>
      )}

      {elemento.tipo === "objeto" && (
        <Campo>
          <CampoDeTexto
            rotulo={t("editor.nome")}
            value={elemento.nome}
            onChange={(evento) => {
              mudar({ nome: evento.target.value });
            }}
          />
          <CampoDeSelecao
            rotulo={t("editor.objeto.tipo")}
            value={elemento.objeto}
            onChange={(evento) => {
              const objeto = tiposDeObjeto.find((tipo) => tipo === evento.target.value);
              if (objeto !== undefined) mudar({ objeto });
            }}
          >
            {tiposDeObjeto.map((tipo) => (
              <option key={tipo} value={tipo}>
                {t(`editor.objeto.${tipo}`)}
              </option>
            ))}
          </CampoDeSelecao>
        </Campo>
      )}

      {elemento.tipo === "criatura" && (
        <Campo>
          <CampoDeTexto
            rotulo={t("editor.nome")}
            value={elemento.nome}
            onChange={(evento) => {
              mudar({ nome: evento.target.value });
            }}
          />
          <CampoDeTexto
            rotulo={t("editor.criatura.vida", { maximo: elemento.vidaMaxima })}
            type="number"
            min={0}
            max={elemento.vidaMaxima}
            value={elemento.vida}
            onChange={(evento) => {
              const vida = Number(evento.target.value);
              if (Number.isFinite(vida)) mudar({ vida });
            }}
          />
          <p className="text-sm">{t("editor.criatura.ca", { ca: elemento.ca })}</p>
          <CaixaDeMarcacao
            rotulo={t("editor.criatura.oculta")}
            marcada={elemento.oculta}
            aoMudar={(oculta) => {
              mudar({ oculta });
            }}
          />
        </Campo>
      )}

      <Botao
        variante="secundario"
        tamanho="pequeno"
        className="self-start"
        onClick={() => {
          remover(elemento.id);
        }}
      >
        {t("editor.remover")}
      </Botao>
    </section>
  );
}
