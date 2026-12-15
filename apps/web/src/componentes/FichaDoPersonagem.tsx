import { BarraDeVida, cn, Dica, Icone, Painel, type NomeDoIcone } from "@vtt/ui";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { PersonagemDemo } from "../demo/campanhas.ts";
import {
  antecedentes,
  atributos,
  beneficiosDoAntecedente,
  classes,
  modificador,
  racas,
  type OpcaoDeCriacao,
} from "../demo/criacao.ts";
import {
  classeDeArmadura,
  deslocamento,
  iniciativa,
  percepcaoPassiva,
  periciaDoPersonagem,
  pericias,
  proficiencia,
  testeDeResistencia,
  vidaMaxima,
  type Parte,
  type ValorComOrigem,
} from "../demo/ficha.ts";
import { useInventarioDo } from "../demo/inventario.ts";

/** +2, +0 ou −1 (com o sinal de menos tipográfico). */
export function comSinal(valor: number): string {
  return valor < 0 ? `−${String(-valor)}` : `+${String(valor)}`;
}

function siglaDe(id: string): string {
  return atributos.find((atributo) => atributo.id === id)?.sigla ?? id;
}

/**
 * Ficha do personagem: cada número abre uma dica com as partes que o formam.
 * Feita para servir também de painel na mesa de jogo (issue #7).
 */
export function FichaDoPersonagem({ personagem }: { personagem: PersonagemDemo }) {
  const { t, i18n } = useTranslation();
  const formatoDeMetros = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 });
  const antecedente = antecedentes.find((item) => item.id === personagem.idDoAntecedente);
  const vida = vidaMaxima({
    raca: personagem.idDaRaca,
    classe: personagem.idDaClasse,
    nivel: personagem.nivel,
    constituicao: personagem.atributos.constituicao,
  });
  const ca = classeDeArmadura(personagem, useInventarioDo(personagem).equipados);
  const andar = deslocamento(personagem);

  const destaques: {
    chave:
      "ca" | "vidaMaxima" | "iniciativa" | "deslocamento" | "proficiencia" | "percepcaoPassiva";
    icone: NomeDoIcone;
    valor: ValorComOrigem;
    texto: string;
    /** Unidade mostrada em letra comum ao lado do número (a fonte dos títulos só tem maiúsculas). */
    unidade?: string;
  }[] = [
    { chave: "ca", icone: "escudo", valor: ca, texto: String(ca.total) },
    { chave: "vidaMaxima", icone: "curar", valor: vida, texto: String(vida.total) },
    {
      chave: "iniciativa",
      icone: "disparada",
      valor: iniciativa(personagem),
      texto: comSinal(iniciativa(personagem).total),
    },
    {
      chave: "deslocamento",
      icone: "mover",
      valor: andar,
      texto: formatoDeMetros.format(andar.total),
      unidade: t("ficha.metros"),
    },
    {
      chave: "proficiencia",
      icone: "dado",
      valor: proficiencia(personagem),
      texto: comSinal(proficiencia(personagem).total),
    },
    {
      chave: "percepcaoPassiva",
      icone: "examinar",
      valor: percepcaoPassiva(personagem),
      texto: String(percepcaoPassiva(personagem).total),
    },
  ];

  return (
    <article aria-labelledby="nome-do-personagem" className="@container flex flex-col gap-6">
      <header className="flex flex-wrap items-center gap-5">
        <div
          aria-hidden="true"
          className="flex size-24 shrink-0 items-center justify-center rounded-sm border-2 border-ouro bg-pedra shadow-[0_0_24px_rgb(201_164_92/0.25)]"
        >
          <Icone nome={personagem.icone} className="size-16 text-ouro-claro" />
        </div>
        <div className="flex min-w-60 flex-1 flex-col gap-1">
          <h1
            id="nome-do-personagem"
            data-sem-traducao
            className="font-titulo text-3xl font-bold tracking-wide text-ouro"
          >
            {personagem.nome}
          </h1>
          <p className="text-pergaminho-suave">
            <span data-sem-traducao>
              {personagem.raca} · {personagem.classe}
            </span>{" "}
            · {t("ficha.nivel", { nivel: personagem.nivel })}
          </p>
          <p className="text-sm text-pergaminho-suave">
            {t("ficha.antecedente", { nome: antecedente?.nome ?? "" })}
          </p>
        </div>
        <div className="w-full max-w-72">
          <BarraDeVida
            atual={personagem.vidaAtual}
            maximo={personagem.vidaMaxima}
            rotulo={t("ficha.vida", { nome: personagem.nome })}
          />
        </div>
      </header>

      <ul
        aria-label={t("ficha.resumo")}
        className="grid grid-cols-2 gap-3 @xl:grid-cols-3 @5xl:grid-cols-6"
      >
        {destaques.map(({ chave, icone, valor, texto, unidade }) => (
          <li key={chave}>
            <NumeroComOrigem
              rotulo={t(`ficha.destaques.${chave}`)}
              rotuloAcessivel={t("ficha.rotulos.destaque", {
                rotulo: t(`ficha.destaques.${chave}`),
                valor: unidade === undefined ? texto : `${texto} ${unidade}`,
              })}
              valor={valor}
              texto={unidade === undefined ? texto : `${texto} ${unidade}`}
            >
              <span className="flex w-full flex-col items-center gap-1 rounded-sm border border-ouro-escuro bg-couro px-2 py-3 shadow-[0_6px_18px_rgb(0_0_0/0.4)] group-hover:border-ouro">
                <Icone nome={icone} className="size-6 text-ouro-escuro" />
                <span data-sem-traducao className="font-titulo text-2xl font-bold text-ouro-claro">
                  {texto}
                  {unidade !== undefined && (
                    <>
                      {" "}
                      <span className="font-sans text-base font-semibold">{unidade}</span>
                    </>
                  )}
                </span>{" "}
                <span className="text-center text-xs text-pergaminho-suave">
                  {t(`ficha.destaques.${chave}`)}
                </span>
              </span>
            </NumeroComOrigem>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 @5xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] @6xl:grid-cols-[22rem_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <Painel titulo={t("ficha.atributos")} aria-label={t("ficha.atributos")} nivelDoTitulo={2}>
            <ul className="grid grid-cols-3 gap-x-3 gap-y-4">
              {atributos.map(({ id, nome, sigla }) => (
                <li key={id}>
                  <Medalhao
                    nome={nome}
                    sigla={sigla}
                    valor={personagem.atributos[id]}
                    textoDaDica={t("ficha.explicacaoDoAtributo", {
                      valor: personagem.atributos[id],
                      modificador: comSinal(modificador(personagem.atributos[id])),
                    })}
                  />
                </li>
              ))}
            </ul>
          </Painel>
          <Painel
            titulo={t("ficha.resistencias")}
            aria-label={t("ficha.resistencias")}
            nivelDoTitulo={2}
          >
            <ul className="flex flex-col">
              {atributos.map(({ id, nome }) => {
                const teste = testeDeResistencia(personagem, id);
                return (
                  <li key={id}>
                    <LinhaComBonus nome={nome} valor={teste} proficiente={teste.proficiente} />
                  </li>
                );
              })}
            </ul>
          </Painel>
        </div>

        <Painel titulo={t("ficha.pericias")} aria-label={t("ficha.pericias")} nivelDoTitulo={2}>
          <ul className="flex flex-col">
            {pericias.map(({ nome }) => {
              const pericia = periciaDoPersonagem(personagem, nome);
              return (
                <li key={nome}>
                  <LinhaComBonus
                    nome={nome}
                    sigla={siglaDe(pericia.atributo)}
                    valor={pericia}
                    proficiente={pericia.proficiente}
                  />
                </li>
              );
            })}
          </ul>
        </Painel>

        <Tracos personagem={personagem} />
      </div>
    </article>
  );
}

/** Um botão que mostra a conta do número na dica, ao passar o mouse ou focar. */
export function NumeroComOrigem({
  rotulo,
  rotuloAcessivel,
  valor,
  texto,
  children,
  className,
}: {
  rotulo: string;
  /** Nome do botão para leitores de tela, como "Classe de Armadura: 16". */
  rotuloAcessivel: string;
  valor: ValorComOrigem;
  texto: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Dica conteudo={<ContaDoNumero rotulo={rotulo} valor={valor} texto={texto} />}>
      <button
        type="button"
        aria-label={rotuloAcessivel}
        className={cn(
          "group flex w-full cursor-help rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
          className,
        )}
      >
        {children}
      </button>
    </Dica>
  );
}

function ContaDoNumero({
  rotulo,
  valor,
  texto,
}: {
  rotulo: string;
  valor: ValorComOrigem;
  texto: string;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex min-w-48 flex-col gap-1">
      <p className="font-titulo text-ouro">{rotulo}</p>
      <ul className="flex flex-col gap-0.5">
        {valor.partes.map((parte) => (
          <li
            key={`${parte.chave}-${String(parte.params?.["nome"] ?? "")}`}
            className="flex justify-between gap-4"
          >
            <span>{rotuloDaParte(t, parte)}</span>
            <span data-sem-traducao className="tabular-nums">
              {parte.absoluto === true ? String(parte.valor) : comSinal(parte.valor)}
            </span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between gap-4 border-t border-ouro-escuro pt-1 font-semibold">
        <span>{t("ficha.total")}</span>
        <span data-sem-traducao className="tabular-nums text-ouro-claro">
          {texto}
        </span>
      </p>
    </div>
  );
}

type Traduzir = ReturnType<typeof useTranslation>["t"];

function rotuloDaParte(t: Traduzir, parte: Parte): string {
  // A chave é montada em tempo de execução; os parâmetros variam por parte.
  const traduzir = t as unknown as (chave: string, opcoes: object) => string;
  return traduzir(`ficha.partes.${parte.chave}`, parte.params ?? {});
}

function Medalhao({
  nome,
  sigla,
  valor,
  textoDaDica,
}: {
  nome: string;
  sigla: string;
  valor: number;
  textoDaDica: string;
}) {
  const { t } = useTranslation();
  const mod = comSinal(modificador(valor));
  return (
    <Dica
      conteudo={
        <div className="flex flex-col gap-1">
          <p data-sem-traducao className="font-titulo text-ouro">
            {nome}
          </p>
          <p>{textoDaDica}</p>
        </div>
      }
    >
      <button
        type="button"
        aria-label={t("ficha.rotulos.atributo", { nome, sigla, valor, modificador: mod })}
        className="group flex w-full cursor-help flex-col items-center gap-1 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro"
      >
        <span data-sem-traducao className="text-xs tracking-widest text-pergaminho-suave">
          <abbr title={nome} className="no-underline">
            {sigla}
          </abbr>
        </span>{" "}
        <span className="relative flex size-20 items-center justify-center rounded-full border-2 border-ouro bg-[radial-gradient(circle_at_50%_35%,var(--color-couro),var(--color-pedra))] shadow-[inset_0_0_12px_rgb(0_0_0/0.6),0_4px_12px_rgb(0_0_0/0.45)] group-hover:border-ouro-claro">
          <span data-sem-traducao className="font-titulo text-2xl font-bold text-ouro-claro">
            {mod}
          </span>{" "}
          <span
            data-sem-traducao
            className="absolute -bottom-2.5 rounded-full border border-ouro-escuro bg-pedra px-2 text-xs text-pergaminho"
          >
            {valor}
          </span>
        </span>
      </button>
    </Dica>
  );
}

/** Uma linha de teste de resistência ou perícia, com a gema de proficiência. */
function LinhaComBonus({
  nome,
  sigla,
  valor,
  proficiente,
}: {
  nome: string;
  sigla?: string;
  valor: ValorComOrigem;
  proficiente: boolean;
}) {
  const { t } = useTranslation();
  const texto = comSinal(valor.total);
  const rotuloAcessivel =
    sigla === undefined
      ? t(proficiente ? "ficha.rotulos.linhaProficiente" : "ficha.rotulos.linha", {
          nome,
          valor: texto,
        })
      : t(proficiente ? "ficha.rotulos.periciaProficiente" : "ficha.rotulos.pericia", {
          nome,
          atributo: sigla,
          valor: texto,
        });
  return (
    <NumeroComOrigem rotulo={nome} rotuloAcessivel={rotuloAcessivel} valor={valor} texto={texto}>
      <span className="flex w-full items-center gap-3 border-b border-ouro-escuro/30 px-1 py-1.5 group-hover:bg-couro">
        <span
          aria-hidden="true"
          className={cn(
            "size-2.5 shrink-0 rotate-45 border border-ouro",
            proficiente ? "bg-ouro shadow-[0_0_6px_rgb(201_164_92/0.8)]" : "bg-transparent",
          )}
        />
        <span data-sem-traducao className={cn("flex-1", proficiente && "text-ouro-claro")}>
          {nome}
        </span>{" "}
        {sigla !== undefined && (
          <>
            <span data-sem-traducao className="text-xs text-pergaminho-suave">
              {sigla}
            </span>{" "}
          </>
        )}
        <span data-sem-traducao className="w-8 text-right font-semibold tabular-nums">
          {texto}
        </span>
      </span>
    </NumeroComOrigem>
  );
}

function Tracos({ personagem }: { personagem: PersonagemDemo }) {
  const { t } = useTranslation();
  const raca: OpcaoDeCriacao | undefined = racas.find((item) => item.id === personagem.idDaRaca);
  const classe: OpcaoDeCriacao | undefined = classes.find(
    (item) => item.id === personagem.idDaClasse,
  );
  const antecedente = antecedentes.find((item) => item.id === personagem.idDoAntecedente);
  const grupos = [
    { chave: "raca", nome: raca?.nome, tracos: raca?.tracos ?? [] },
    {
      chave: "classe",
      nome: classe?.nome,
      tracos: (classe?.tracos ?? []).filter((traco) => traco.detalhe !== true),
    },
  ] as const;
  const talento = beneficiosDoAntecedente[personagem.idDoAntecedente].talento;

  return (
    <Painel
      titulo={t("ficha.tracos")}
      aria-label={t("ficha.tracos")}
      nivelDoTitulo={2}
      className="@5xl:col-span-2 @6xl:col-span-1"
    >
      <div className="flex flex-col gap-4">
        {grupos.map((grupo) => (
          <section key={grupo.chave} aria-labelledby={`tracos-${grupo.chave}`}>
            <h3
              id={`tracos-${grupo.chave}`}
              data-sem-traducao
              className="mb-1 font-titulo text-ouro-claro"
            >
              {grupo.nome}
            </h3>
            <dl className="flex flex-col gap-1.5 text-sm">
              {grupo.tracos.map((traco) => (
                <div key={traco.nome}>
                  <dt data-sem-traducao className="font-semibold text-pergaminho">
                    {traco.nome}
                  </dt>
                  <dd data-sem-traducao className="text-pergaminho-suave">
                    {traco.descricao}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        <section aria-labelledby="tracos-antecedente">
          <h3
            id="tracos-antecedente"
            data-sem-traducao
            className="mb-1 font-titulo text-ouro-claro"
          >
            {antecedente?.nome}
          </h3>
          <dl className="text-sm">
            <dt className="font-semibold text-pergaminho">{t("ficha.talento")}</dt>
            <dd data-sem-traducao className="text-pergaminho-suave">
              {talento}
            </dd>
          </dl>
        </section>
      </div>
    </Painel>
  );
}
