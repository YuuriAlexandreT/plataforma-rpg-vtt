import { Link } from "@tanstack/react-router";
import {
  BarraDeVida,
  Botao,
  Dica,
  Icone,
  MenuContextual,
  MenuDeAcoes,
  nomesDosIcones,
  Painel,
  type GrupoDeMenu,
} from "@vtt/ui";
import type { TFunction } from "i18next";
import { useId, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

/*
 * Catálogo dos componentes do tema. Serve para revisão visual,
 * para o teste de contraste (axe) e para a regressão de capturas de tela.
 * Todos os textos vêm de textos.pt-BR.json desta funcionalidade.
 */

const cores = [
  { chave: "pedra", classe: "bg-pedra" },
  { chave: "couro", classe: "bg-couro" },
  { chave: "ouro", classe: "bg-ouro" },
  { chave: "pergaminho", classe: "bg-pergaminho" },
  { chave: "vida", classe: "bg-vida" },
  { chave: "magia", classe: "bg-magia" },
  { chave: "cura", classe: "bg-cura" },
] as const;

const raridades = [
  { chave: "comum", classe: "text-raridade-comum" },
  { chave: "incomum", classe: "text-raridade-incomum" },
  { chave: "raro", classe: "text-raridade-raro" },
  { chave: "muitoRaro", classe: "text-raridade-muito-raro" },
  { chave: "lendario", classe: "text-raridade-lendario" },
] as const;

const variantes = ["primario", "secundario", "perigo", "fantasma"] as const;

function gruposDeExemplo(t: TFunction, registrar: (acao: string) => void): GrupoDeMenu[] {
  const item = (id: string, rotulo: string) => ({
    id,
    rotulo,
    aoSelecionar: () => {
      registrar(rotulo);
    },
  });
  return [
    {
      id: "acoes",
      titulo: t("catalogo.menus.grupoAcoes"),
      itens: [
        {
          ...item("atacar", t("catalogo.menus.atacar")),
          detalhe: t("catalogo.menus.umaAcao"),
          perigo: true,
        },
        {
          ...item("misseis", t("catalogo.menus.misseis")),
          detalhe: t("catalogo.menus.umaAcao"),
          desabilitado: true,
          motivo: t("catalogo.menus.semEspacos"),
        },
      ],
    },
    { id: "outros", itens: [item("examinar", t("catalogo.menus.examinar"))] },
  ];
}

export function Catalogo() {
  const { t } = useTranslation();
  const [ultimaAcao, setUltimaAcao] = useState<string | null>(null);
  const grupos = gruposDeExemplo(t, setUltimaAcao);

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 p-8">
      <Link
        to="/"
        className="self-start text-sm text-pergaminho-suave underline hover:text-ouro-claro"
      >
        {t("app.voltar")}
      </Link>
      <header className="flex flex-col gap-2">
        <h1 className="font-titulo text-3xl font-bold tracking-wide text-ouro">
          {t("catalogo.titulo")}
        </h1>
        <p className="text-pergaminho-suave">{t("catalogo.subtitulo")}</p>
      </header>

      <Secao titulo={t("catalogo.secoes.cores")}>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {cores.map((cor) => (
            <li key={cor.chave} className="flex flex-col gap-1">
              <span
                aria-hidden="true"
                className={`h-14 rounded-sm border border-ouro-escuro ${cor.classe}`}
              />
              <span className="font-semibold">{t(`catalogo.cores.${cor.chave}.nome`)}</span>
              <span className="text-xs text-pergaminho-suave">
                {t(`catalogo.cores.${cor.chave}.uso`)}
              </span>
            </li>
          ))}
        </ul>
        <ul className="mt-4 flex flex-wrap gap-6" aria-label={t("catalogo.raridades.rotulo")}>
          {raridades.map((raridade) => (
            <li key={raridade.chave} className={`font-semibold ${raridade.classe}`}>
              {t(`catalogo.raridades.${raridade.chave}`)}
            </li>
          ))}
        </ul>
      </Secao>

      <Secao titulo={t("catalogo.secoes.tipografia")}>
        <div className="flex flex-col gap-3">
          <p className="font-titulo text-2xl text-ouro">{t("catalogo.tipografia.titulo")}</p>
          <p className="font-narrativa text-xl">{t("catalogo.tipografia.narrativa")}</p>
          <p className="font-interface text-sm">{t("catalogo.tipografia.interface")}</p>
        </div>
      </Secao>

      <Secao titulo={t("catalogo.secoes.botoes")}>
        <div className="flex flex-col gap-4">
          {variantes.map((variante) => (
            <div key={variante} className="flex flex-wrap items-center gap-3">
              <span className="w-28 text-sm text-pergaminho-suave">
                {t(`catalogo.botoes.variantes.${variante}`)}
              </span>
              <Botao variante={variante}>{t("catalogo.botoes.normal")}</Botao>
              <Botao variante={variante} disabled>
                {t("catalogo.botoes.desabilitado")}
              </Botao>
              <Botao variante={variante} carregando>
                {t("catalogo.botoes.carregando")}
              </Botao>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <span className="w-28 text-sm text-pergaminho-suave">
              {t("catalogo.botoes.tamanhos")}
            </span>
            <Botao tamanho="pequeno">{t("catalogo.botoes.pequeno")}</Botao>
            <Botao tamanho="medio">{t("catalogo.botoes.medio")}</Botao>
            <Botao tamanho="grande">{t("catalogo.botoes.grande")}</Botao>
          </div>
          <p className="text-sm text-pergaminho-suave">{t("catalogo.botoes.dicaDeFoco")}</p>
        </div>
      </Secao>

      <Secao titulo={t("catalogo.secoes.icones")}>
        <ul className="flex flex-wrap gap-3" aria-label={t("catalogo.icones.rotulo")}>
          {nomesDosIcones.map((nome) => {
            const rotulo = t(`icones.${nome}`, { ns: "ui" });
            return (
              <li key={nome}>
                <Dica conteudo={rotulo}>
                  <span
                    tabIndex={0}
                    className="flex size-11 items-center justify-center rounded-sm border border-ouro-escuro bg-couro"
                  >
                    <Icone nome={nome} rotulo={rotulo} className="size-7" />
                  </span>
                </Dica>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          <Botao variante="secundario">
            <Icone nome="atacar" categoria="ataque" />
            {t("catalogo.icones.atacar")}
          </Botao>
          <Botao variante="secundario">
            <Icone nome="magia" categoria="magia" />
            {t("catalogo.icones.magias")}
          </Botao>
          <Botao variante="secundario">
            <Icone nome="pocao" categoria="item" />
            {t("catalogo.icones.inventario")}
          </Botao>
        </div>
      </Secao>

      <Secao titulo={t("catalogo.secoes.dicas")}>
        <div className="flex flex-wrap items-center gap-3">
          <Dica conteudo={t("catalogo.dicas.simplesConteudo")}>
            <Botao variante="secundario">{t("catalogo.dicas.simples")}</Botao>
          </Dica>
          <Dica
            lado="right"
            conteudo={
              <span className="flex flex-col gap-1">
                <span className="font-semibold text-ouro">{t("catalogo.dicas.magiaNome")}</span>
                <span>{t("catalogo.dicas.magiaDescricao")}</span>
              </span>
            }
          >
            <Botao variante="secundario">{t("catalogo.dicas.comTitulo")}</Botao>
          </Dica>
        </div>
      </Secao>

      <Secao titulo={t("catalogo.secoes.menus")}>
        <div className="flex flex-wrap items-center gap-6">
          <MenuDeAcoes grupos={grupos} rotulo={t("catalogo.menus.acoesGoblin")}>
            <Botao variante="perigo">{t("catalogo.menus.goblin")}</Botao>
          </MenuDeAcoes>
          <MenuContextual grupos={grupos} rotulo={t("catalogo.menus.acoesBau")}>
            <div
              tabIndex={0}
              className="rounded-sm border border-dashed border-ouro-escuro px-6 py-4 text-sm text-pergaminho-suave"
            >
              {t("catalogo.menus.bau")}
            </div>
          </MenuContextual>
          <p role="status" className="text-sm text-pergaminho-suave">
            {ultimaAcao === null
              ? t("catalogo.menus.nenhumaAcao")
              : t("catalogo.menus.acaoEscolhida", { acao: ultimaAcao })}
          </p>
        </div>
      </Secao>

      <Secao titulo={t("catalogo.secoes.barrasDeVida")}>
        <div className="grid max-w-md gap-3">
          <BarraDeVida atual={20} maximo={20} rotulo={t("catalogo.barras.cheia")} />
          <BarraDeVida atual={9} maximo={20} rotulo={t("catalogo.barras.ferido")} />
          <BarraDeVida atual={3} maximo={20} rotulo={t("catalogo.barras.critico")} />
          <BarraDeVida
            atual={14}
            maximo={20}
            temporarios={5}
            rotulo={t("catalogo.barras.temporarios")}
          />
          <BarraDeVida atual={0} maximo={20} rotulo={t("catalogo.barras.caido")} />
          <BarraDeVida atual={6} maximo={30} rotulo={t("catalogo.barras.ogro")} ocultarNumeros />
          <BarraDeVida
            atual={7}
            maximo={12}
            rotulo={t("catalogo.barras.pequena")}
            tamanho="pequeno"
          />
        </div>
      </Secao>

      <Secao titulo={t("catalogo.secoes.paineis")}>
        <div className="grid gap-6 md:grid-cols-3">
          <Painel titulo={t("catalogo.paineis.couro")}>{t("catalogo.paineis.couroTexto")}</Painel>
          <Painel titulo={t("catalogo.paineis.pergaminho")} superficie="pergaminho">
            <p>{t("catalogo.paineis.pergaminhoTexto")}</p>
            <Botao variante="secundario" tamanho="pequeno" className="mt-3">
              {t("catalogo.paineis.lerDiario")}
            </Botao>
          </Painel>
          <Painel titulo={t("catalogo.paineis.erro")} role="alert" className="border-vida-clara">
            <p className="text-vida-clara">{t("catalogo.paineis.erroTexto")}</p>
            <Botao variante="secundario" tamanho="pequeno" className="mt-3">
              {t("catalogo.paineis.tentarDeNovo")}
            </Botao>
          </Painel>
        </div>
      </Secao>
    </main>
  );
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  // Um id gerado: títulos com espaço quebrariam o aria-labelledby, que é uma lista de ids.
  const idDoTitulo = useId();
  return (
    <section aria-labelledby={idDoTitulo} className="flex flex-col gap-4">
      <h2 id={idDoTitulo} className="font-titulo text-xl text-ouro">
        {titulo}
      </h2>
      {children}
    </section>
  );
}
