import { createRootRoute, notFound, Outlet, redirect } from "@tanstack/react-router";
import type { ParseKeys } from "i18next";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Carregando, ErroDeCarga } from "./componentes/EstadosDeCarga.tsx";
import { dados } from "./dados/fonte.ts";
import type { CampanhaDemo, PersonagemDemo } from "./demo/campanhas.ts";
import { aplicarNoDocumento, useConfiguracoes } from "./demo/configuracoes.ts";
import { useSessao } from "./demo/sessao.ts";

/*
 * Peças de rota que todas as funcionalidades usam: a rota raiz, a exigência
 * de sessão, os carregadores de campanha e personagem e os textos de carga
 * e erro. Cada funcionalidade declara as suas rotas em rotas.tsx, e
 * src/rotas.tsx junta tudo.
 */

function Raiz() {
  const { t } = useTranslation();
  const titulo = t("app.titulo");
  useEffect(() => {
    document.title = titulo;
  }, [titulo]);
  const tamanhoDoTexto = useConfiguracoes((estado) => estado.tamanhoDoTexto);
  const reduzirAnimacoes = useConfiguracoes((estado) => estado.reduzirAnimacoes);
  const altoContraste = useConfiguracoes((estado) => estado.altoContraste);
  useEffect(() => {
    aplicarNoDocumento({ tamanhoDoTexto, reduzirAnimacoes, altoContraste });
  }, [tamanhoDoTexto, reduzirAnimacoes, altoContraste]);
  return <Outlet />;
}

export const raiz = createRootRoute({ component: Raiz });

/**
 * As telas de dentro só abrem com alguém conectado; sem sessão, vão para
 * Entrar. Com a API, a sessão do cookie é recuperada na primeira tela.
 */
export async function exigirSessao() {
  if (useSessao.getState().conta !== null) return;
  const conta = await dados().contas.contaAtual();
  if (conta === null) {
    // eslint-disable-next-line @typescript-eslint/only-throw-error -- é assim que o roteador redireciona
    throw redirect({ to: "/entrar" });
  }
  useSessao.getState().entrar(conta);
}

export function TextoDeCarga({ chave }: { chave: ParseKeys }) {
  const { t } = useTranslation();
  return <Carregando mensagem={t(chave)} />;
}

export function ErroDasCampanhas() {
  const { t } = useTranslation();
  return <ErroDeCarga mensagem={t("campanhas.erroAoCarregar")} />;
}

export function CampanhaNaoEncontrada() {
  const { t } = useTranslation();
  return <ErroDeCarga mensagem={t("selecao.naoEncontrada")} />;
}

export function PersonagemNaoEncontrado() {
  const { t } = useTranslation();
  return <ErroDeCarga mensagem={t("ficha.naoEncontrado")} />;
}

/** A campanha da rota; sem ela, "não encontrada". Com `doMestre`, só se a pessoa for o Mestre. */
export async function carregarCampanha(id: string, doMestre = false): Promise<CampanhaDemo> {
  const campanha = await dados().campanhas.buscar(id);
  if (campanha === null || (doMestre && campanha.papel !== "mestre")) {
    // eslint-disable-next-line @typescript-eslint/only-throw-error -- é assim que o roteador indica "não encontrado"
    throw notFound();
  }
  return campanha;
}

export interface DadosDaFicha {
  campanha: CampanhaDemo;
  personagem: PersonagemDemo;
}

export async function carregarPersonagem(params: {
  id: string;
  personagemId: string;
}): Promise<DadosDaFicha> {
  const campanha = await dados().campanhas.buscar(params.id);
  const personagem = campanha?.personagens.find((item) => item.id === params.personagemId);
  if (campanha === null || personagem === undefined) {
    // eslint-disable-next-line @typescript-eslint/only-throw-error -- é assim que o roteador indica "não encontrado"
    throw notFound();
  }
  return { campanha, personagem };
}
