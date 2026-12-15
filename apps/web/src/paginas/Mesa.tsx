import { Link } from "@tanstack/react-router";
import { BarraDeVida, Botao, cn, Dica, Icone, type NomeDoIcone } from "@vtt/ui";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useTranslation } from "react-i18next";
import type { CampanhaDemo, PersonagemDemo } from "../demo/campanhas.ts";
import {
  distancia,
  ehChao,
  METROS_POR_QUADRADO,
  montarCena,
  previsaoDoAtaque,
  useMesa,
  type Quadrado,
  type TokenDemo,
} from "../demo/mesa.ts";
import { montarCenaDoMestre, personagensDaCripta, salasReveladasDoMestre } from "../demo/mestre.ts";
import type { MotorDaMesa } from "../mesa/MotorDaMesa.ts";
import { FaixaDoMestre } from "./FaixaDoMestre.tsx";
import {
  abrirFichas,
  nenhumaFicha,
  PainelDeFichas,
  type FichasAbertas,
} from "./PainelDeFichas.tsx";

/**
 * Mesa de jogo do protótipo: o mapa em PixiJS com o HUD em React por cima,
 * conforme o esboço da seção 8 do plano. Sem personagem, abre como Mestre.
 */
export function Mesa({
  campanha,
  personagem,
  extras = 0,
}: {
  campanha: CampanhaDemo;
  /** Sem personagem, a mesa abre como Mestre, com a faixa do Mestre. */
  personagem?: PersonagemDemo;
  /** Criaturas extras para medir o desempenho (?tokens=200). */
  extras?: number;
}) {
  const { t } = useTranslation();
  const elementoDaMesa = useRef<HTMLDivElement>(null);
  const motor = useRef<MotorDaMesa | null>(null);
  const [semWebgl, setSemWebgl] = useState(false);
  const [motorPronto, setMotorPronto] = useState(false);
  const [alvo, setAlvo] = useState<string | null>(null);
  const [mira, setMira] = useState(false);
  /** Fichas abertas em abas sobre a mesa. */
  const [fichas, setFichas] = useState<FichasAbertas>(nenhumaFicha);
  const verFichas = useCallback((ids: readonly string[]) => {
    setFichas((atual) => abrirFichas(atual, ids));
  }, []);
  const [, redesenharMenu] = useState(0);
  const cena = useMesa((estado) => estado.cena);
  const recursos = useMesa((estado) => estado.recursos);
  const mestre = personagem === undefined;
  const meuId = useMesa((estado) => estado.meuToken) ?? "";
  const salasReveladas = useMesa((estado) => estado.salasReveladas);
  const meu = cena?.tokens.find((token) => token.id === meuId);
  const personagemId = personagem?.id ?? null;

  // Abre a cena uma vez por personagem; o estado vive na memória do navegador.
  useEffect(() => {
    if (personagemId === null) {
      useMesa.getState().abrir(montarCenaDoMestre(), null, salasReveladasDoMestre);
    } else {
      useMesa.getState().abrir(montarCena(campanha.personagens, extras), personagemId);
    }
  }, [campanha.personagens, extras, personagemId]);

  const abrirMenu = useCallback(
    (id: string) => {
      const estado = useMesa.getState();
      const token = estado.cena?.tokens.find((item) => item.id === id);
      const daVez = estado.cena?.tokens.find((item) => item.id === estado.meuToken);
      if (token === undefined) return;
      if (daVez !== undefined && token.lado !== daVez.lado) {
        if (mira) {
          setMira(false);
          atacar(id);
          return;
        }
        setAlvo(id);
      } else {
        setAlvo(null);
        motor.current?.centralizarEm(id);
      }
    },
    // atacar só lê o estado atual da mesa
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mira],
  );
  const abrirMenuRef = useRef(abrirMenu);
  const alvoRef = useRef(alvo);
  const mirandoRef = useRef(mira);
  useLayoutEffect(() => {
    abrirMenuRef.current = abrirMenu;
    alvoRef.current = alvo;
    mirandoRef.current = mira;
  });

  // Cria a mesa PixiJS quando há cena; a biblioteca só carrega nesta tela.
  const temCena = cena !== null;
  useEffect(() => {
    const elemento = elementoDaMesa.current;
    const cenaAtual = useMesa.getState().cena;
    if (elemento === null || cenaAtual === null) return;
    let cancelado = false;
    void import("../mesa/MotorDaMesa.ts").then(async ({ MotorDaMesa }) => {
      const criado = await MotorDaMesa.criar(elemento, cenaAtual, {
        aoClicarToken: (id) => {
          // Um aliado (do mesmo lado de quem joga) abre a ficha; um adversário, o menu.
          const estado = useMesa.getState();
          const token = estado.cena?.tokens.find((item) => item.id === id);
          const daVez = estado.cena?.tokens.find((item) => item.id === estado.meuToken);
          if (
            token !== undefined &&
            daVez !== undefined &&
            token.lado === daVez.lado &&
            !mirandoRef.current
          ) {
            setAlvo(null);
            setFichas((atual) => abrirFichas(atual, [id]));
            return;
          }
          abrirMenuRef.current(id);
        },
        aoClicarChao: (quadrado) => {
          setAlvo(null);
          if (useMesa.getState().mover(quadrado)) motor.current?.mostrarCaminho(null, null, false);
        },
        aoPassarNoChao: (quadrado) => {
          mostrarCaminhoAte(motor.current, useMesa.getState().meuToken ?? "", quadrado);
        },
        aoMoverCamera: () => {
          // Só redesenha o HUD se houver menu aberto para acompanhar o token.
          if (alvoRef.current !== null) redesenharMenu((n) => n + 1);
        },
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
  }, [temCena]);

  // O anel dourado acompanha quem joga: o personagem, ou o token da vez para o Mestre.
  useEffect(() => {
    motor.current?.destacarSelecionado(meuId === "" ? null : meuId);
  }, [meuId, motorPronto]);

  // Névoa nas salas cobertas; o Mestre vê através dela.
  useEffect(() => {
    if (cena === null) return;
    motor.current?.mostrarNevoa(
      cena.salas.filter((_, indice) => salasReveladas[indice] === false),
      mestre,
    );
  }, [cena, salasReveladas, mestre, motorPronto]);

  // Mantém o desenho igual ao estado: posições, vida e alcance do movimento.
  useEffect(() => {
    if (cena === null) return;
    motor.current?.atualizarTokens(visiveis(cena.tokens, mestre));
    motor.current?.mostrarAlcance(meu?.posicao ?? null, recursos.movimento, (q) =>
      ehChao(q, cena.salas),
    );
  }, [cena, meu?.posicao, recursos.movimento, motorPronto, mestre]);

  function atacar(alvoId: string) {
    const resultado = useMesa.getState().atacar(alvoId);
    setAlvo(null);
    if (!resultado.ok) {
      useMesa.getState().anotar("emBreve", { motivo: t(`mesa.motivos.${resultado.motivo}`) });
      return;
    }
    motor.current?.numeroFlutuante(
      alvoId,
      resultado.acertou ? String(resultado.dano) : t("mesa.errou"),
      resultado.acertou ? "dano" : "erro",
    );
  }

  const tokenDoAlvo = cena?.tokens.find((token) => token.id === alvo);
  const personagensDaMesa = mestre ? personagensDaCripta : campanha.personagens;
  const posicaoDoMenu = alvo === null ? null : (motor.current?.posicaoNaTela(alvo) ?? null);

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-pedra text-pergaminho">
      <p className="relative z-20 bg-magia/20 px-4 py-1 text-center text-xs">
        {t(mestre ? "mesa.mestre.demo" : "mesa.demo")}
      </p>
      <main className="relative flex-1">
        <h1 className="sr-only">
          {t(mestre ? "mesa.mestre.titulo" : "mesa.titulo", { cena: cena?.nome ?? "" })}
        </h1>
        <div
          ref={elementoDaMesa}
          data-testid="mesa"
          className={cn("absolute inset-0", mira && "cursor-crosshair")}
        />
        {semWebgl && (
          <p className="absolute inset-x-0 top-1/2 text-center text-pergaminho-suave">
            {t("mesa.semWebgl")}
          </p>
        )}

        <Link
          to="/campanhas/$id"
          params={{ id: campanha.id }}
          className="absolute top-3 left-3 z-10 rounded-sm border border-ouro-escuro bg-pedra/90 px-3 py-1 text-sm text-pergaminho-suave hover:text-ouro-claro"
        >
          {t("mesa.sair")}
        </Link>

        {cena !== null && (
          <>
            <FaixaDeIniciativa
              tokens={visiveis(cena.tokens, mestre)}
              meuId={meuId}
              aoEscolher={(id) => {
                abrirMenu(id);
              }}
            />
            <RetratosDoGrupo
              tokens={cena.tokens.filter((token) => token.lado === "grupo")}
              meuId={meuId}
              aoCentralizar={(id) => {
                setAlvo(null);
                motor.current?.centralizarEm(id);
              }}
              aoVerFicha={(id) => {
                verFichas([id]);
              }}
              aoVerTodas={() => {
                verFichas(
                  cena.tokens.filter((token) => token.lado === "grupo").map((token) => token.id),
                );
              }}
            />
            <RegistroDeAcoes />
            {mestre && (
              <FaixaDoMestre
                aoCentralizar={(id) => {
                  motor.current?.centralizarEm(id);
                }}
              />
            )}
          </>
        )}

        {tokenDoAlvo !== undefined && meu !== undefined && (
          <MenuDoAlvo
            alvo={tokenDoAlvo}
            atacante={meu}
            posicao={posicaoDoMenu}
            aoAtacar={() => {
              atacar(tokenDoAlvo.id);
            }}
            aoExaminar={() => {
              useMesa.getState().anotar("examinar", {
                nome: tokenDoAlvo.nome,
                ca: tokenDoAlvo.ca,
                vida: tokenDoAlvo.vida,
                vidaMaxima: tokenDoAlvo.vidaMaxima,
              });
              setAlvo(null);
            }}
            aoConversar={() => {
              useMesa.getState().anotar("conversar", { nome: tokenDoAlvo.nome });
              setAlvo(null);
            }}
            aoFechar={() => {
              setAlvo(null);
            }}
            {...(mestre || tokenDoAlvo.personagemId !== undefined
              ? {
                  aoVerFicha: () => {
                    setAlvo(null);
                    verFichas([tokenDoAlvo.id]);
                  },
                }
              : {})}
          />
        )}
        {cena !== null && (
          <PainelDeFichas
            estado={fichas}
            tokens={cena.tokens}
            personagens={personagensDaMesa}
            aoMudar={setFichas}
          />
        )}
      </main>
      {meu !== undefined && (
        <BarraDeAcoes
          meu={meu}
          mira={mira}
          aoMirar={() => {
            setMira((atual) => !atual);
            setAlvo(null);
          }}
        />
      )}
    </div>
  );
}

/** Os jogadores não veem os tokens que o Mestre escondeu. */
function visiveis(tokens: readonly TokenDemo[], mestre: boolean): readonly TokenDemo[] {
  return mestre ? tokens : tokens.filter((token) => token.oculto !== true);
}

/** Desenha o caminho até o quadrado sob o ponteiro, verde se o movimento alcança. */
function mostrarCaminhoAte(motor: MotorDaMesa | null, meuId: string, quadrado: Quadrado | null) {
  const estado = useMesa.getState();
  const eu = estado.cena?.tokens.find((token) => token.id === meuId);
  if (eu === undefined || quadrado === null || estado.cena === null) {
    motor?.mostrarCaminho(null, null, false);
    return;
  }
  const custo = distancia(eu.posicao, quadrado);
  const possivel =
    custo > 0 && custo <= estado.recursos.movimento && ehChao(quadrado, estado.cena.salas);
  motor?.mostrarCaminho(eu.posicao, quadrado, possivel);
}

function FaixaDeIniciativa({
  tokens,
  meuId,
  aoEscolher,
}: {
  tokens: readonly TokenDemo[];
  meuId: string;
  aoEscolher: (id: string) => void;
}) {
  const { t } = useTranslation();
  const ordem = useMesa((estado) => estado.ordem);
  const rodada = useMesa((estado) => estado.rodada);
  const vez = useMesa((estado) => estado.vez);
  return (
    <nav
      aria-label={t("mesa.iniciativa")}
      className="absolute top-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 rounded-sm border border-ouro-escuro bg-pedra/90 px-3 py-2"
    >
      <ol className="flex gap-2">
        {ordem.map((id, indice) => {
          const token = tokens.find((item) => item.id === id);
          if (token === undefined) return null;
          const daVez = indice === vez;
          return (
            <li key={id}>
              <button
                type="button"
                aria-label={t(daVez ? "mesa.naIniciativaDaVez" : "mesa.naIniciativa", {
                  nome: token.nome,
                  valor: token.iniciativa,
                })}
                aria-current={daVez ? "step" : undefined}
                onClick={() => {
                  aoEscolher(id);
                }}
                className={cn(
                  "flex size-12 items-center justify-center rounded-sm border-2 bg-couro",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
                  token.lado === "grupo" ? "border-cura" : "border-vida",
                  daVez && "ring-2 ring-ouro-claro ring-offset-2 ring-offset-pedra",
                  token.vida <= 0 && "opacity-40",
                  id === meuId && "bg-couro-claro",
                )}
              >
                <Icone nome={token.icone} className="size-8 text-ouro-claro" />
              </button>
            </li>
          );
        })}
      </ol>
      <p className="font-titulo text-sm whitespace-nowrap text-ouro">
        {t("mesa.rodada", { rodada })}
      </p>
    </nav>
  );
}

function RetratosDoGrupo({
  tokens,
  meuId,
  aoCentralizar,
  aoVerFicha,
  aoVerTodas,
}: {
  tokens: readonly TokenDemo[];
  meuId: string;
  aoCentralizar: (id: string) => void;
  aoVerFicha: (id: string) => void;
  aoVerTodas: () => void;
}) {
  const { t } = useTranslation();
  return (
    <section
      aria-label={t("mesa.grupo")}
      className="absolute top-20 left-3 z-10 flex w-52 flex-col gap-2"
    >
      {tokens.map((token) => (
        <div
          key={token.id}
          className={cn(
            "relative flex flex-col gap-1 rounded-sm border bg-pedra/90 p-2",
            token.id === meuId ? "border-ouro" : "border-ouro-escuro",
          )}
        >
          <button
            type="button"
            onClick={() => {
              aoVerFicha(token.id);
            }}
            className={cn(
              "group flex items-center gap-2 pr-7 text-left",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
            )}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-cura bg-couro group-hover:border-ouro">
              <Icone nome={token.icone} className="size-7 text-ouro-claro" />
            </span>
            <span className="truncate text-sm group-hover:text-ouro-claro">
              <span className="sr-only">{t("mesa.verFicha")}</span>{" "}
              <span data-sem-traducao>{token.nome}</span>
            </span>
          </button>
          <BarraDeVida
            atual={token.vida}
            maximo={token.vidaMaxima}
            rotulo={t("selecao.vida", { nome: token.nome })}
            tamanho="pequeno"
          />
          <Dica conteudo={t("mesa.centralizarDica")}>
            <button
              type="button"
              aria-label={t("mesa.centralizar", { nome: token.nome })}
              onClick={() => {
                aoCentralizar(token.id);
              }}
              className={cn(
                "absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-sm text-pergaminho-suave",
                "hover:bg-couro hover:text-ouro-claro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
              )}
            >
              <Icone nome="examinar" className="size-4" />
            </button>
          </Dica>
        </div>
      ))}
      <Botao tamanho="pequeno" variante="secundario" onClick={aoVerTodas}>
        {t("mesa.fichas.doGrupo")}
      </Botao>
    </section>
  );
}

function RegistroDeAcoes() {
  const { t } = useTranslation();
  const registro = useMesa((estado) => estado.registro);
  const fim = useRef<HTMLLIElement>(null);
  useEffect(() => {
    fim.current?.scrollIntoView({ block: "end" });
  }, [registro.length]);
  return (
    <section
      aria-label={t("mesa.registro.titulo")}
      className="absolute right-3 bottom-3 z-10 w-96 rounded-sm border border-ouro-escuro bg-pedra/90"
    >
      <h2 className="border-b border-ouro-escuro/60 px-3 py-1 font-titulo text-sm text-ouro">
        {t("mesa.registro.titulo")}
      </h2>
      <div role="log" className="max-h-40 overflow-y-auto px-3 py-2 text-sm">
        <ol className="flex flex-col gap-1">
          {registro.map((entrada, indice) => (
            <li
              key={entrada.id}
              ref={indice === registro.length - 1 ? fim : undefined}
              className={cn(
                entrada.chave === "acerto" || entrada.chave === "acertoECai"
                  ? "text-vida-clara"
                  : entrada.chave === "erro"
                    ? "text-pergaminho-suave"
                    : "text-pergaminho",
              )}
            >
              {t(`mesa.registro.${entrada.chave}`, entrada.params)}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Menu radial ao clicar num inimigo: Atacar (com a previsão), Examinar e Conversar. */
function MenuDoAlvo({
  alvo,
  atacante,
  posicao,
  aoAtacar,
  aoExaminar,
  aoConversar,
  aoFechar,
  aoVerFicha,
}: {
  alvo: TokenDemo;
  atacante: TokenDemo;
  posicao: { x: number; y: number } | null;
  aoAtacar: () => void;
  aoExaminar: () => void;
  aoConversar: () => void;
  aoFechar: () => void;
  /** Com ficha, o menu ganha um quarto item e as opções formam uma cruz. */
  aoVerFicha?: () => void;
}) {
  const { t } = useTranslation();
  const menu = useRef<HTMLDivElement>(null);
  const previsao = previsaoDoAtaque(atacante, alvo);
  const longe = distancia(atacante.posicao, alvo.posicao) > atacante.ataque.alcance;

  useEffect(() => {
    menu.current?.querySelector<HTMLButtonElement>("[role=menuitem]")?.focus();
  }, [alvo.id]);

  // Esc fecha o menu mesmo se o foco tiver ficado no mapa depois do clique.
  useEffect(() => {
    function aoTeclarEsc(evento: globalThis.KeyboardEvent) {
      if (evento.key === "Escape") aoFechar();
    }
    document.addEventListener("keydown", aoTeclarEsc);
    return () => {
      document.removeEventListener("keydown", aoTeclarEsc);
    };
  }, [aoFechar]);

  function aoTeclar(evento: KeyboardEvent<HTMLDivElement>) {
    const itens = Array.from(
      menu.current?.querySelectorAll<HTMLButtonElement>("[role=menuitem]") ?? [],
    );
    const atual = itens.findIndex((item) => item === document.activeElement);
    if (evento.key === "ArrowDown" || evento.key === "ArrowRight") {
      evento.preventDefault();
      itens[(atual + 1) % itens.length]?.focus();
    } else if (evento.key === "ArrowUp" || evento.key === "ArrowLeft") {
      evento.preventDefault();
      itens[(atual - 1 + itens.length) % itens.length]?.focus();
    }
  }

  const opcoes: {
    chave: string;
    icone: NomeDoIcone;
    rotulo: string;
    detalhe?: string;
    aoEscolher: () => void;
    lugar: string;
  }[] = [
    {
      chave: "atacar",
      icone: "atacar",
      rotulo: t("mesa.menu.atacar"),
      detalhe: longe
        ? t("mesa.menu.longe")
        : t("mesa.menu.previsao", {
            arma: previsao.arma,
            chance: previsao.chance,
            dano: previsao.dano,
          }),
      aoEscolher: aoAtacar,
      lugar: "-translate-y-24",
    },
    {
      chave: "examinar",
      icone: "examinar",
      rotulo: t("mesa.menu.examinar"),
      aoEscolher: aoExaminar,
      lugar: aoVerFicha === undefined ? "-translate-x-24 translate-y-12" : "-translate-x-24",
    },
    {
      chave: "conversar",
      icone: "interagir",
      rotulo: t("mesa.menu.conversar"),
      aoEscolher: aoConversar,
      lugar: aoVerFicha === undefined ? "translate-x-24 translate-y-12" : "translate-x-24",
    },
    ...(aoVerFicha === undefined
      ? []
      : [
          {
            chave: "ficha",
            icone: "pergaminho" as const,
            rotulo: t("mesa.menu.ficha"),
            aoEscolher: aoVerFicha,
            lugar: "translate-y-24",
          },
        ]),
  ];

  return (
    <div
      ref={menu}
      role="menu"
      aria-label={t("mesa.menu.rotulo", { nome: alvo.nome })}
      onKeyDown={aoTeclar}
      style={
        posicao === null
          ? { left: "50%", top: "45%" }
          : { left: `${String(posicao.x)}px`, top: `${String(posicao.y)}px` }
      }
      className="pointer-events-none absolute z-30 size-40 -translate-x-1/2 -translate-y-1/2"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full border-2 border-ouro/60 bg-pedra/40"
      />
      {opcoes.map((opcao) => (
        <Dica
          key={opcao.chave}
          conteudo={opcao.detalhe ?? opcao.rotulo}
          lado={opcao.chave === "atacar" ? "top" : "bottom"}
        >
          <button
            type="button"
            role="menuitem"
            aria-description={opcao.detalhe}
            onClick={opcao.aoEscolher}
            className={cn(
              "pointer-events-auto absolute top-1/2 left-1/2 -mt-8 -ml-8 flex size-16 flex-col items-center justify-center rounded-full border-2 border-ouro bg-couro text-[0.65rem] shadow-[0_6px_18px_rgb(0_0_0/0.6)]",
              "hover:bg-couro-claro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
              opcao.lugar,
            )}
          >
            <Icone nome={opcao.icone} className="size-6 text-ouro-claro" />
            {opcao.rotulo}
          </button>
        </Dica>
      ))}
      {!longe && (
        <p
          data-sem-traducao
          className={cn(
            "pointer-events-none absolute top-full left-1/2 -translate-x-1/2 rounded-sm border border-ouro-escuro bg-pedra/95 px-2 py-1 text-xs whitespace-nowrap text-ouro-claro",
            aoVerFicha === undefined ? "mt-6" : "mt-16",
          )}
        >
          {t("mesa.menu.previsao", {
            arma: previsao.arma,
            chance: previsao.chance,
            dano: previsao.dano,
          })}
        </p>
      )}
    </div>
  );
}

function Gema({ rotulo, disponivel }: { rotulo: string; disponivel: boolean }) {
  const { t } = useTranslation();
  return (
    <span className="flex items-center gap-1.5 text-xs">
      <span
        aria-hidden="true"
        className={cn(
          "size-3 rotate-45 border border-ouro",
          disponivel ? "bg-ouro shadow-[0_0_6px_rgb(201_164_92/0.8)]" : "bg-transparent",
        )}
      />
      {rotulo}{" "}
      <span className="sr-only">
        {disponivel ? t("mesa.recursos.disponivel") : t("mesa.recursos.usada")}
      </span>
    </span>
  );
}

function BarraDeAcoes({
  meu,
  mira,
  aoMirar,
}: {
  meu: TokenDemo;
  mira: boolean;
  aoMirar: () => void;
}) {
  const { t, i18n } = useTranslation();
  const recursos = useMesa((estado) => estado.recursos);
  const encerrar = useMesa((estado) => estado.encerrarTurno);
  const anotar = useMesa((estado) => estado.anotar);
  const metros = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 });
  const emBreve = (acao: string) => () => {
    anotar("emBreve", { motivo: t("mesa.motivos.emBreve", { acao }) });
  };
  const acoes: {
    chave: "atacar" | "disparada" | "esquivar" | "magias" | "itens" | "descansar";
    icone: NomeDoIcone;
    aoClicar: () => void;
    ativa?: boolean;
  }[] = [
    { chave: "atacar", icone: "atacar", aoClicar: aoMirar, ativa: mira },
    { chave: "disparada", icone: "disparada", aoClicar: emBreve(t("mesa.acoes.disparada")) },
    { chave: "esquivar", icone: "esquivar", aoClicar: emBreve(t("mesa.acoes.esquivar")) },
    { chave: "magias", icone: "magia", aoClicar: emBreve(t("mesa.acoes.magias")) },
    { chave: "itens", icone: "pocao", aoClicar: emBreve(t("mesa.acoes.itens")) },
    { chave: "descansar", icone: "descansar", aoClicar: emBreve(t("mesa.acoes.descansar")) },
  ];
  return (
    <section
      aria-label={t("mesa.barra")}
      className="relative z-20 flex flex-wrap items-center gap-4 border-t border-ouro-escuro bg-couro px-4 py-3"
    >
      <div className="w-48">
        <BarraDeVida
          atual={meu.vida}
          maximo={meu.vidaMaxima}
          rotulo={t("selecao.vida", { nome: meu.nome })}
        />
      </div>
      <div className="flex gap-3">
        <Gema rotulo={t("mesa.recursos.acao")} disponivel={recursos.acao} />
        <Gema rotulo={t("mesa.recursos.bonus")} disponivel={recursos.bonus} />
        <Gema rotulo={t("mesa.recursos.reacao")} disponivel={recursos.reacao} />
      </div>
      <p className="text-sm">
        {t("mesa.recursos.movimento", {
          restante: metros.format(recursos.movimento * METROS_POR_QUADRADO),
          total: metros.format(meu.deslocamento * METROS_POR_QUADRADO),
        })}
      </p>
      <ul aria-label={t("mesa.acoes.rotulo")} className="flex flex-1 justify-center gap-2">
        {acoes.map((acao) => (
          <li key={acao.chave}>
            <Dica conteudo={t(`mesa.acoes.${acao.chave}`)}>
              <button
                type="button"
                aria-label={t(`mesa.acoes.${acao.chave}`)}
                aria-pressed={acao.ativa}
                onClick={acao.aoClicar}
                className={cn(
                  "flex size-12 items-center justify-center rounded-sm border-2 bg-pedra",
                  "hover:border-ouro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
                  acao.ativa === true ? "border-vida-clara bg-vida/30" : "border-ouro-escuro",
                )}
              >
                <Icone nome={acao.icone} className="size-7 text-ouro-claro" />
              </button>
            </Dica>
          </li>
        ))}
      </ul>
      <Botao onClick={encerrar}>{t("mesa.fimDoTurno")}</Botao>
    </section>
  );
}
