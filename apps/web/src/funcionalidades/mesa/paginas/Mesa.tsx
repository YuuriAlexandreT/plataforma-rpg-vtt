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
import type { CampanhaDemo, PersonagemDemo } from "../../nucleo/demo/campanhas.ts";
import { dadosAnimados, useConfiguracoes } from "../../nucleo/demo/configuracoes.ts";
import {
  distancia,
  ehChao,
  METROS_POR_QUADRADO,
  montarCena,
  previsaoDoAtaque,
  sortearDado,
  useMesa,
  type Quadrado,
  type TokenDemo,
} from "../estado/mesa.ts";
import {
  montarCenaDoMestre,
  personagensDaCripta,
  salasReveladasDoMestre,
} from "../estado/mestre.ts";
import type { MotorDaMesa } from "../motor/MotorDaMesa.ts";
import { ColunaDoGrupo } from "./ColunaDoGrupo.tsx";
import { useAtalhoDeDesfazer } from "./FaixaDoMestre.tsx";
import { abrirFichas, nenhumaFicha, type FichasAbertas } from "./PainelDeFichas.tsx";
import { PainelLateral, type EstadoDoPainel } from "./PainelLateral.tsx";
import { RolagemDoD20 } from "./RolagemDoD20.tsx";

/**
 * Mesa de jogo do protótipo, na organização escolhida na revisão de UX (opção C):
 * grupo e seleção numa coluna à esquerda, painel com abas à direita e o mapa
 * em PixiJS no meio, com a iniciativa em cima e a barra de ações embaixo.
 * Sem personagem, abre como Mestre.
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
  const [rolagem, setRolagem] = useState<{
    /** Muda a cada ataque; é a key que monta um quadro novo. */
    id: number;
    /** O d20 já sorteado; o ataque só se resolve quando o dado para. */
    natural: number;
    alvoId: string;
    /** O resultado fica na tela até o fim do turno em que saiu. */
    rodada: number;
    vez: number;
  } | null>(null);
  const rodada = useMesa((estado) => estado.rodada);
  const vez = useMesa((estado) => estado.vez);
  const animarDados = useConfiguracoes(dadosAnimados);
  const mestre = personagem === undefined;
  /** Fichas abertas em abas no painel da direita. */
  const [fichas, setFichas] = useState<FichasAbertas>(nenhumaFicha);
  const [painel, setPainel] = useState<EstadoDoPainel>({
    aberto: true,
    aba: mestre ? "mestre" : "registro",
  });
  const verFichas = useCallback((ids: readonly string[]) => {
    setFichas((atual) => abrirFichas(atual, ids));
    setPainel({ aberto: true, aba: "fichas" });
  }, []);
  const [, redesenharMenu] = useState(0);
  const cena = useMesa((estado) => estado.cena);
  const recursos = useMesa((estado) => estado.recursos);
  useAtalhoDeDesfazer(mestre);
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
    void import("../motor/MotorDaMesa.ts").then(async ({ MotorDaMesa }) => {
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
            setPainel({ aberto: true, aba: "fichas" });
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

  /** Resolve o ataque no estado e mostra o dano no alvo. */
  function resolverAtaque(alvoId: string, sortear?: (lados: number) => number) {
    const ca = useMesa.getState().cena?.tokens.find((token) => token.id === alvoId)?.ca ?? 0;
    const resultado = useMesa.getState().atacar(alvoId, sortear);
    if (!resultado.ok) return null;
    motor.current?.numeroFlutuante(
      alvoId,
      resultado.acertou ? String(resultado.dano) : t("mesa.errou"),
      resultado.acertou ? "dano" : "erro",
    );
    return {
      natural: resultado.rolagem,
      bonus: resultado.total - resultado.rolagem,
      total: resultado.total,
      ca,
      acertou: resultado.acertou,
    };
  }

  function atacar(alvoId: string) {
    setAlvo(null);
    const motivo = useMesa.getState().motivoParaNaoAtacar(alvoId);
    if (motivo !== null) {
      useMesa.getState().anotar("emBreve", { motivo: t(`mesa.motivos.${motivo}`) });
      return;
    }
    if (!animarDados) {
      resolverAtaque(alvoId);
      return;
    }
    // O d20 sai já sorteado; o ataque se resolve com ele quando o dado para.
    const natural = sortearDado(20);
    const { rodada, vez } = useMesa.getState();
    setRolagem((anterior) => ({ id: (anterior?.id ?? 0) + 1, natural, alvoId, rodada, vez }));
  }

  const tokenDoAlvo = cena?.tokens.find((token) => token.id === alvo);
  const personagensDaMesa = mestre ? personagensDaCripta : campanha.personagens;
  const posicaoDoMenu = alvo === null ? null : (motor.current?.posicaoNaTela(alvo) ?? null);

  const grupo = cena?.tokens.filter((token) => token.lado === "grupo") ?? [];
  const centralizar = (id: string) => {
    setAlvo(null);
    motor.current?.centralizarEm(id);
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-pedra text-pergaminho">
      <p className="bg-magia/20 px-4 py-1 text-center text-xs">
        {t(mestre ? "mesa.mestre.demo" : "mesa.demo")}
      </p>
      <div className="flex min-h-0 flex-1">
        <ColunaDoGrupo
          campanhaId={campanha.id}
          grupo={grupo}
          personagens={personagensDaMesa}
          meuId={meuId}
          selecionado={tokenDoAlvo ?? meu}
          atacante={meu}
          mestre={mestre}
          aoVerFicha={(id) => {
            verFichas([id]);
          }}
          aoVerTodas={() => {
            verFichas(grupo.map((token) => token.id));
          }}
          aoCentralizar={centralizar}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <main className="relative min-h-0 flex-1 overflow-hidden">
            <h1 className="sr-only">
              {t(mestre ? "mesa.mestre.titulo" : "mesa.titulo", { cena: cena?.nome ?? "" })}
            </h1>
            <div
              ref={elementoDaMesa}
              data-testid="mesa"
              className={cn("absolute inset-0", mira && "cursor-crosshair")}
            />
            {semWebgl && (
              <p className="absolute inset-x-0 top-1/2 px-4 text-center text-pergaminho-suave">
                {t("mesa.semWebgl")}
              </p>
            )}

            {cena !== null && (
              <FaixaDeIniciativa
                tokens={visiveis(cena.tokens, mestre)}
                meuId={meuId}
                aoEscolher={(id) => {
                  abrirMenu(id);
                }}
              />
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

            {rolagem !== null && rolagem.rodada === rodada && rolagem.vez === vez && (
              <RolagemDoD20
                key={rolagem.id}
                aoParar={() => resolverAtaque(rolagem.alvoId, comD20(rolagem.natural))}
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
        {cena !== null && (
          <PainelLateral
            campanhaId={campanha.id}
            estado={painel}
            aoMudar={setPainel}
            mestre={mestre}
            fichas={fichas}
            aoMudarFichas={setFichas}
            tokens={cena.tokens}
            personagens={personagensDaMesa}
            aoCentralizar={centralizar}
          />
        )}
      </div>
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
      className="absolute top-3 left-1/2 z-10 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-3 rounded-sm border border-ouro-escuro bg-pedra/90 px-3 py-2"
    >
      <p className="font-semibold text-sm whitespace-nowrap text-ouro">
        {t("mesa.rodada", { rodada })}
      </p>
      <ol className="flex min-w-0 gap-1.5 overflow-x-auto pb-0.5">
        {ordem.map((id, indice) => {
          const token = tokens.find((item) => item.id === id);
          if (token === undefined) return null;
          const daVez = indice === vez;
          const vida = token.vidaMaxima > 0 ? (token.vida / token.vidaMaxima) * 100 : 0;
          return (
            <li key={id} className="shrink-0">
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
                  "flex w-[4.5rem] flex-col items-center gap-1 rounded-sm px-1 pt-1 pb-1.5",
                  "hover:bg-couro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
                  daVez && "bg-couro-claro",
                  token.vida <= 0 && "opacity-40",
                )}
              >
                <span
                  className={cn(
                    // Grupo redondo, adversário quadrado, como no mapa: a cor não é o único sinal.
                    "flex items-center justify-center border-2 bg-couro",
                    token.lado === "grupo" ? "rounded-full" : "rounded-sm",
                    daVez ? "size-11 border-ouro-claro" : "size-9",
                    !daVez && (token.lado === "grupo" ? "border-cura" : "border-vida"),
                    id === meuId && !daVez && "bg-couro-claro",
                  )}
                >
                  <Icone
                    nome={token.icone}
                    className={daVez ? "size-8 text-ouro-claro" : "size-6 text-ouro-claro"}
                  />
                </span>
                <span
                  aria-hidden="true"
                  data-sem-traducao
                  className={cn(
                    "line-clamp-2 w-full text-center text-[0.65rem] leading-tight break-words",
                    daVez ? "text-ouro-claro" : "text-pergaminho",
                  )}
                >
                  {token.nome}
                </span>
                <span aria-hidden="true" className="h-1 w-10 overflow-hidden rounded-full bg-pedra">
                  <span
                    className={cn(
                      "block h-full",
                      token.lado === "grupo" ? "bg-cura" : "bg-vida-intensa",
                    )}
                    style={{ width: `${String(vida)}%` }}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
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
          disponivel ? "bg-ouro" : "bg-transparent",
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
      className="relative z-20 flex items-center gap-3 border-t border-ouro-escuro bg-couro px-4 py-2.5"
    >
      <div className="flex w-56 shrink-0 flex-col gap-1.5">
        <p className="flex items-baseline justify-between gap-2 text-sm">
          <span data-sem-traducao className="truncate font-semibold text-ouro">
            {meu.nome}
          </span>
          <span className="shrink-0 text-xs text-pergaminho-suave">
            {t("mesa.recursos.movimento", {
              restante: metros.format(recursos.movimento * METROS_POR_QUADRADO),
              total: metros.format(meu.deslocamento * METROS_POR_QUADRADO),
            })}
          </span>
        </p>
        <BarraDeVida
          atual={meu.vida}
          maximo={meu.vidaMaxima}
          rotulo={t("selecao.vida", { nome: meu.nome })}
        />
        <div className="flex gap-3">
          <Gema rotulo={t("mesa.recursos.acao")} disponivel={recursos.acao} />
          <Gema rotulo={t("mesa.recursos.bonus")} disponivel={recursos.bonus} />
          <Gema rotulo={t("mesa.recursos.reacao")} disponivel={recursos.reacao} />
        </div>
      </div>
      <ul
        aria-label={t("mesa.acoes.rotulo")}
        className="flex min-w-0 flex-1 flex-wrap justify-center gap-2"
      >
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
      <Botao tamanho="grande" className="shrink-0" onClick={encerrar}>
        {t("mesa.fimDoTurno")}
      </Botao>
    </section>
  );
}

/** Sorteio que devolve o d20 já mostrado na primeira rolagem de d20 e sorteia o resto (o dano). */
function comD20(natural: number): (lados: number) => number {
  let usado = false;
  return (lados) => {
    if (lados === 20 && !usado) {
      usado = true;
      return natural;
    }
    return sortearDado(lados);
  };
}
