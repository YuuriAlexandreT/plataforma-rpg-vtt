import { Link, useNavigate } from "@tanstack/react-router";
import { Botao, GrupoDeCartoes, Icone, Painel, cn } from "@vtt/ui";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Fundo } from "../componentes/Fundo.tsx";
import type { CampanhaDemo } from "../demo/campanhas.ts";
import {
  buscarOpcao,
  ehPassoDeEscolha,
  escolhaDoPasso,
  passos,
  useRascunho,
  type OpcaoDeCriacao,
  type Passo,
  type PassoDeEscolha,
} from "../demo/criacao.ts";

interface Props {
  campanha: CampanhaDemo;
  passo: Passo;
}

/** Assistente de criação de personagem em 7 passos, com a prévia sempre à vista. */
export function CriadorDePersonagem({ campanha, passo }: Props) {
  const { t } = useTranslation();
  const navegar = useNavigate();
  const rascunho = useRascunho();
  // Guarda em qual passo o jogador tentou avançar sem escolher; trocar de passo limpa o aviso.
  const [avisoNoPasso, setAvisoNoPasso] = useState<Passo | null>(null);
  const indice = passos.indexOf(passo);
  const anterior = passos[indice - 1];
  const proximo = passos[indice + 1];

  useEffect(() => {
    rascunho.abrir(campanha.id);
  }, [campanha.id, rascunho]);

  // Ao trocar de passo, o foco vai para o título novo, para o leitor de tela anunciar onde está.
  const tituloDoPasso = useRef<HTMLHeadingElement>(null);
  const primeiroPasso = useRef(passo);
  useEffect(() => {
    if (passo !== primeiroPasso.current) tituloDoPasso.current?.focus();
  }, [passo]);

  const concluido = (item: Passo) =>
    ehPassoDeEscolha(item) && rascunho[escolhaDoPasso[item].campo] !== undefined;

  function irPara(destino: Passo) {
    void navegar({
      to: "/campanhas/$id/novo-personagem",
      params: { id: campanha.id },
      search: { passo: destino },
    });
  }

  function avancar() {
    if (ehPassoDeEscolha(passo) && !concluido(passo)) {
      setAvisoNoPasso(passo);
      return;
    }
    if (proximo !== undefined) irPara(proximo);
  }

  return (
    <Fundo>
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 p-6 lg:p-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p data-sem-traducao className="font-titulo text-ouro-claro">
              {campanha.nome}
            </p>
            <h1 className="font-titulo text-3xl font-bold tracking-wide text-ouro">
              {t("criador.titulo")}
            </h1>
          </div>
          <Link
            to="/campanhas/$id"
            params={{ id: campanha.id }}
            className="text-sm text-pergaminho-suave underline hover:text-ouro-claro"
          >
            {t("criador.cancelar")}
          </Link>
        </header>
        <p className="rounded-sm border border-magia/60 bg-magia/15 px-4 py-2 text-sm">
          {t("criador.demo")}
        </p>

        <div className="grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[13rem_minmax(0,1fr)_20rem]">
          <nav aria-label={t("criador.navegacao")}>
            <ol className="flex flex-col gap-1">
              {passos.map((item, posicao) => {
                const atual = item === passo;
                const feito = concluido(item);
                return (
                  <li key={item}>
                    <Link
                      to="/campanhas/$id/novo-personagem"
                      params={{ id: campanha.id }}
                      search={{ passo: item }}
                      // O roteador marca o passo atual com aria-current="page".
                      activeOptions={{ includeSearch: true }}
                      aria-label={
                        feito
                          ? t("criador.passoConcluido", { passo: t(`criador.passos.${item}`) })
                          : undefined
                      }
                      className={cn(
                        "flex items-center gap-3 rounded-sm border px-3 py-2 text-sm transition-colors duration-100",
                        atual
                          ? "border-ouro bg-couro-claro text-ouro-claro"
                          : "border-transparent text-pergaminho-suave hover:border-ouro-escuro hover:text-pergaminho",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        data-sem-traducao
                        className={cn(
                          "flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                          feito
                            ? "border-cura-clara bg-cura/30 text-cura-clara"
                            : "border-ouro-escuro",
                        )}
                      >
                        {feito ? "✓" : posicao + 1}
                      </span>
                      <span>{t(`criador.passos.${item}`)}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </nav>

          <main className="flex min-w-0 flex-col gap-5">
            <header className="flex flex-col gap-1">
              <p className="text-sm text-pergaminho-suave">
                {t("criador.passoAtual", { numero: indice + 1, total: passos.length })}
              </p>
              <h2
                ref={tituloDoPasso}
                tabIndex={-1}
                className="font-titulo text-2xl font-semibold text-ouro outline-none"
              >
                {t(`criador.titulos.${passo}`)}
              </h2>
            </header>

            {ehPassoDeEscolha(passo) ? (
              <PassoDeEscolhaUnica passo={passo} faltaEscolha={avisoNoPasso === passo} />
            ) : (
              <Painel>
                <p>{t("criador.emConstrucao")}</p>
              </Painel>
            )}

            <div className="flex flex-wrap gap-3 border-t border-ouro-escuro/60 pt-4">
              {anterior !== undefined && (
                <Botao
                  variante="fantasma"
                  onClick={() => {
                    irPara(anterior);
                  }}
                >
                  {t("criador.anterior")}
                </Botao>
              )}
              {proximo !== undefined && <Botao onClick={avancar}>{t("criador.proximo")}</Botao>}
            </div>
          </main>

          <Previa />
        </div>
      </div>
    </Fundo>
  );
}

function PassoDeEscolhaUnica({
  passo,
  faltaEscolha,
}: {
  passo: PassoDeEscolha;
  faltaEscolha: boolean;
}) {
  const { t } = useTranslation();
  const { campo, opcoes } = escolhaDoPasso[passo];
  const valor = useRascunho((estado) => estado[campo]);
  const escolher = useRascunho((estado) => estado.escolher);
  const escolhida = buscarOpcao(passo, valor);
  const lista: readonly OpcaoDeCriacao[] = opcoes;

  return (
    <>
      <div data-sem-traducao>
        <GrupoDeCartoes
          rotulo={t(`criador.grupos.${passo}`)}
          opcoes={lista.map((opcao) => ({
            valor: opcao.id,
            titulo: opcao.nome,
            resumo: opcao.resumo,
            icone: opcao.icone,
          }))}
          valor={valor}
          aoMudar={(id) => {
            escolher({ [campo]: id });
          }}
        />
      </div>
      {faltaEscolha && escolhida === undefined && (
        <p role="alert" className="text-sm text-vida-clara">
          {t(`criador.faltaEscolha.${passo}`)}
        </p>
      )}
      {escolhida !== undefined && (
        <Painel titulo={t("criador.oQueMuda", { nome: escolhida.nome })} nivelDoTitulo={3}>
          <Tracos opcao={escolhida} />
        </Painel>
      )}
    </>
  );
}

function Tracos({ opcao }: { opcao: OpcaoDeCriacao }) {
  return (
    <dl data-sem-traducao className="grid gap-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
      {opcao.tracos.map((traco) => (
        <div key={traco.nome} className="contents">
          <dt className="font-semibold text-ouro-claro">{traco.nome}</dt>
          <dd className="text-pergaminho-suave">{traco.descricao}</dd>
        </div>
      ))}
    </dl>
  );
}

function Previa() {
  const { t } = useTranslation();
  const rascunho = useRascunho();
  const escolhas = (Object.keys(escolhaDoPasso) as PassoDeEscolha[]).map((passo) => ({
    passo,
    opcao: buscarOpcao(passo, rascunho[escolhaDoPasso[passo].campo]),
  }));
  const especie = escolhas[0]?.opcao;
  const classe = escolhas[1]?.opcao;
  const retrato = classe?.icone ?? especie?.icone ?? "humano";
  const tracos = escolhas.flatMap(({ opcao }) =>
    (opcao?.tracos ?? [])
      .filter((traco) => traco.detalhe !== true)
      .map((traco) => ({ chave: `${opcao?.id ?? ""}-${traco.nome}`, nome: traco.nome })),
  );

  return (
    <aside aria-labelledby="titulo-da-previa" className="lg:col-span-2 xl:col-span-1">
      <Painel className="flex flex-col gap-4 xl:sticky xl:top-6">
        <h2 id="titulo-da-previa" className="font-titulo text-lg font-semibold text-ouro">
          {t("criador.previa.titulo")}
        </h2>
        <div className="flex items-center gap-4">
          <div
            aria-hidden="true"
            className="flex size-20 shrink-0 items-center justify-center rounded-sm border border-ouro bg-pedra"
          >
            <Icone nome={retrato} className="size-14 text-ouro-claro" />
          </div>
          <div className="flex flex-col">
            <p className="font-titulo text-lg text-pergaminho">{t("criador.previa.nome")}</p>
            <p className="text-sm text-pergaminho-suave">{t("criador.previa.nivel")}</p>
          </div>
        </div>
        <dl className="flex flex-col gap-2 text-sm">
          {escolhas.map(({ passo, opcao }) => (
            <div key={passo} className="flex justify-between gap-3">
              <dt className="text-pergaminho-suave">{t(`criador.passos.${passo}`)}</dt>
              <dd>
                {opcao === undefined ? (
                  <span className="text-pergaminho-suave/80">{t("criador.previa.vazio")}</span>
                ) : (
                  <span data-sem-traducao className="text-ouro-claro">
                    {opcao.nome}
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
        {tracos.length > 0 && (
          <div className="flex flex-col gap-2 border-t border-ouro-escuro/60 pt-3">
            <h3 className="text-sm font-semibold text-ouro">{t("criador.previa.tracos")}</h3>
            <ul data-sem-traducao className="flex flex-wrap gap-1.5">
              {tracos.map((traco) => (
                <li
                  key={traco.chave}
                  className="rounded-sm border border-ouro-escuro px-2 py-0.5 text-xs"
                >
                  {traco.nome}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Painel>
    </aside>
  );
}
