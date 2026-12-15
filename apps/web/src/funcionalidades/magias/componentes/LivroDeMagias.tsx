import { Botao, cn, Icone, Painel } from "@vtt/ui";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { PersonagemDemo } from "../../nucleo/demo/campanhas.ts";
import {
  ataqueDeMagia,
  buscarMagia,
  cdDeMagia,
  ehConjurador,
  espacosDeMagia,
  limiteDePreparadas,
  maiorCirculo,
  useLivroDo,
  useMagias,
  type ClasseConjuradora,
  type LivroDemo,
  type MagiaDemo,
} from "../estado/magias.ts";
import { comSinal, NumeroComOrigem } from "../../personagem/index.ts";

/**
 * Livro de magias: truques e magias por círculo, espaços como gemas e
 * preparar com um clique, até o limite da classe e do nível.
 */
export function LivroDeMagias({
  personagem,
  embutido = false,
}: {
  personagem: PersonagemDemo;
  /** Dentro do painel da mesa: sem o título da página, e a largura vem do painel. */
  embutido?: boolean;
}) {
  const { t } = useTranslation();
  const livro = useLivroDo(personagem);
  const classe = personagem.idDaClasse;

  return (
    <div className="@container flex flex-col gap-6">
      {!embutido && (
        <header className="flex flex-col gap-1">
          <h1 className="font-titulo text-3xl font-bold tracking-wide text-ouro">
            {t("magias.titulo")}
          </h1>
          <p data-sem-traducao className="text-pergaminho-suave">
            {personagem.nome}
          </p>
        </header>
      )}
      {livro === null || !ehConjurador(classe) ? (
        <Painel>
          <p>{t("magias.naoConjura", { classe: personagem.classe })}</p>
        </Painel>
      ) : (
        <Conteudo personagem={personagem} classe={classe} livro={livro} />
      )}
    </div>
  );
}

function Conteudo({
  personagem,
  classe,
  livro,
}: {
  personagem: PersonagemDemo;
  classe: ClasseConjuradora;
  livro: LivroDemo;
}) {
  const { t } = useTranslation();
  const alternar = useMagias((estado) => estado.alternarPreparada);
  const descansar = useMagias((estado) => estado.descansoLongo);
  const [aviso, setAviso] = useState("");
  const limite = limiteDePreparadas(classe, personagem.nivel);
  const cheio = livro.preparadas.length >= limite;
  const cd = cdDeMagia(personagem, classe);
  const ataque = ataqueDeMagia(personagem, classe);
  const circulos = Array.from({ length: maiorCirculo(personagem.nivel) }, (_, i) => i + 1);

  function aoAlternar(magia: MagiaDemo) {
    const estava = livro.preparadas.includes(magia.id);
    if (alternar(personagem, magia.id)) {
      setAviso(
        t(estava ? "magias.avisos.despreparada" : "magias.avisos.preparada", { nome: magia.nome }),
      );
    }
  }

  const destaques = [
    { chave: "cd", valor: cd, texto: String(cd.total) },
    { chave: "ataque", valor: ataque, texto: comSinal(ataque.total) },
  ] as const;

  return (
    <>
      <div className="grid grid-cols-3 gap-4 @3xl:grid-cols-[repeat(3,minmax(0,12rem))_minmax(0,1fr)]">
        {destaques.map(({ chave, valor, texto }) => (
          <NumeroComOrigem
            key={chave}
            rotulo={t(`magias.${chave}`)}
            rotuloAcessivel={t("ficha.rotulos.destaque", {
              rotulo: t(`magias.${chave}`),
              valor: texto,
            })}
            valor={valor}
            texto={texto}
          >
            <span className="flex w-full flex-col items-center gap-1 rounded-sm border border-ouro-escuro bg-couro px-2 py-3 group-hover:border-ouro">
              <span data-sem-traducao className="font-titulo text-2xl font-bold text-ouro-claro">
                {texto}
              </span>{" "}
              <span className="text-center text-xs text-pergaminho-suave">
                {t(`magias.${chave}`)}
              </span>
            </span>
          </NumeroComOrigem>
        ))}
        <div className="flex flex-col items-center gap-1 rounded-sm border border-ouro-escuro bg-couro px-2 py-3">
          <span data-sem-traducao className="font-titulo text-2xl font-bold text-ouro-claro">
            {livro.preparadas.length} / {limite}
          </span>
          <span className="text-center text-xs text-pergaminho-suave">
            {t("magias.preparadas")}
          </span>
        </div>
        <EspacosDeMagia personagem={personagem} livro={livro} />
      </div>

      <p className="text-sm text-pergaminho-suave">
        {t(classe === "mago" ? "magias.comoPrepararMago" : "magias.comoPrepararClerigo", {
          limite,
        })}
      </p>
      <p role="status" className="min-h-6 text-sm text-ouro-claro">
        {cheio && aviso === "" ? t("magias.avisos.limite", { limite }) : aviso}
      </p>

      <SecaoDoLivro titulo={t("magias.truques")}>
        <ListaDeMagias
          magias={livro.truques.flatMap((id) => buscarMagia(id) ?? [])}
          livro={livro}
          cheio={cheio}
          aoAlternar={aoAlternar}
        />
      </SecaoDoLivro>
      {circulos.map((circulo) => (
        <SecaoDoLivro key={circulo} titulo={t("magias.circulo", { circulo })}>
          <ListaDeMagias
            magias={livro.disponiveis
              .flatMap((id) => buscarMagia(id) ?? [])
              .filter((magia) => magia.circulo === circulo)}
            livro={livro}
            cheio={cheio}
            aoAlternar={aoAlternar}
          />
        </SecaoDoLivro>
      ))}
      <Botao
        variante="secundario"
        className="self-start"
        onClick={() => {
          descansar(personagem);
          setAviso(t("magias.avisos.descanso"));
        }}
      >
        {t("magias.descansoLongo")}
      </Botao>
    </>
  );
}

/** Os espaços de magia de cada círculo, como gemas: acesa é disponível, apagada é gasta. */
function EspacosDeMagia({ personagem, livro }: { personagem: PersonagemDemo; livro: LivroDemo }) {
  const { t } = useTranslation();
  const definirGastos = useMagias((estado) => estado.definirGastos);
  const espacos = espacosDeMagia(personagem.nivel);
  return (
    <section
      aria-labelledby="titulo-dos-espacos"
      className="col-span-3 flex flex-col gap-2 rounded-sm border border-ouro-escuro bg-couro px-4 py-3 @3xl:col-span-1"
    >
      <h2 id="titulo-dos-espacos" className="text-xs text-pergaminho-suave">
        {t("magias.espacos")}
      </h2>
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {espacos.map((total, indice) => {
          const circulo = indice + 1;
          const gastos = livro.gastos[indice] ?? 0;
          const disponiveis = total - gastos;
          return (
            <li key={circulo} className="flex items-center gap-2">
              <span data-sem-traducao className="w-6 font-semibold text-sm text-ouro-claro">
                {circulo}º
              </span>
              <span className="flex gap-3 px-1">
                {Array.from({ length: total }, (_, posicao) => {
                  const acesa = posicao < disponiveis;
                  return (
                    <button
                      key={posicao}
                      type="button"
                      aria-label={t(acesa ? "magias.gemaDisponivel" : "magias.gemaGasta", {
                        circulo,
                        posicao: posicao + 1,
                        total,
                      })}
                      onClick={() => {
                        definirGastos(personagem, circulo, acesa ? gastos + 1 : gastos - 1);
                      }}
                      className={cn(
                        "size-4 rotate-45 border-2 transition-colors",
                        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
                        acesa
                          ? "border-magia-clara bg-magia-clara"
                          : "border-magia bg-transparent opacity-60",
                      )}
                    />
                  );
                })}
              </span>
              <span className="sr-only">
                {t("magias.restantes", { circulo, disponiveis, total })}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * Um círculo do livro: título e linha divisória, sem moldura. As magias já são
 * cartões, e cartão dentro de moldura vira caixa dentro de caixa.
 */
function SecaoDoLivro({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section aria-label={titulo} className="flex flex-col gap-3">
      <h2 className="border-b border-ouro-escuro/60 pb-2 text-lg font-semibold text-ouro">
        {titulo}
      </h2>
      {children}
    </section>
  );
}

function ListaDeMagias({
  magias,
  livro,
  cheio,
  aoAlternar,
}: {
  magias: MagiaDemo[];
  livro: LivroDemo;
  cheio: boolean;
  aoAlternar: (magia: MagiaDemo) => void;
}) {
  return (
    <ul className="grid gap-3 @2xl:grid-cols-2 @5xl:grid-cols-3">
      {magias.map((magia) => (
        <li key={magia.id}>
          <CartaoDeMagia
            magia={magia}
            preparada={magia.circulo === 0 || livro.preparadas.includes(magia.id)}
            bloqueada={cheio && !livro.preparadas.includes(magia.id)}
            aoAlternar={() => {
              aoAlternar(magia);
            }}
          />
        </li>
      ))}
    </ul>
  );
}

function CartaoDeMagia({
  magia,
  preparada,
  bloqueada,
  aoAlternar,
}: {
  magia: MagiaDemo;
  preparada: boolean;
  bloqueada: boolean;
  aoAlternar: () => void;
}) {
  const { t } = useTranslation();
  const truque = magia.circulo === 0;
  return (
    <article
      aria-labelledby={`magia-${magia.id}`}
      className={cn(
        "flex h-full flex-col gap-2 rounded-sm border bg-pedra p-3",
        preparada ? "border-magia-clara bg-magia/10" : "border-ouro-escuro/60",
      )}
    >
      <div className="flex items-start gap-2">
        <Icone
          nome="magia"
          className={cn(
            "mt-0.5 size-5 shrink-0",
            preparada ? "text-magia-clara" : "text-ouro-escuro",
          )}
        />
        <div className="flex flex-1 flex-col">
          <h3 id={`magia-${magia.id}`} data-sem-traducao className="font-semibold text-ouro-claro">
            {magia.nome}
          </h3>
          <p className="text-xs text-pergaminho-suave">
            {t(`magias.escolas.${magia.escola}`)}
            {magia.concentracao === true && `, ${t("magias.concentracao")}`}
            {magia.ritual === true && `, ${t("magias.ritual")}`}
          </p>
        </div>
      </div>
      <dl className="grid grid-cols-3 gap-1 text-xs">
        {(["tempo", "alcance", "duracao"] as const).map((campo) => (
          <div key={campo}>
            <dt className="text-pergaminho-suave">{t(`magias.campos.${campo}`)}</dt>
            <dd data-sem-traducao>{magia[campo]}</dd>
          </div>
        ))}
      </dl>
      <p data-sem-traducao className="flex-1 text-sm text-pergaminho">
        {magia.descricao}
      </p>
      {truque ? (
        <p className="text-xs text-magia-clara">{t("magias.sempre")}</p>
      ) : (
        <button
          type="button"
          aria-pressed={preparada}
          disabled={bloqueada}
          onClick={aoAlternar}
          className={cn(
            "self-start rounded-sm border px-3 py-1 text-sm transition-colors",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
            "disabled:cursor-not-allowed disabled:opacity-50",
            preparada
              ? "border-magia-clara bg-magia/30 text-pergaminho"
              : "border-ouro-escuro text-ouro-claro hover:border-ouro",
          )}
        >
          <span aria-hidden="true">{preparada ? t("magias.preparada") : t("magias.preparar")}</span>
          <span className="sr-only">{t("magias.prepararX", { nome: magia.nome })}</span>
        </button>
      )}
    </article>
  );
}
