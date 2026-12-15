import type { ReactElement } from "react";
import {
  createRootRoute,
  createRoute,
  createRouter,
  notFound,
  Outlet,
  redirect,
  type RouterHistory,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Carregando, ErroDeCarga } from "./funcionalidades/nucleo/componentes/EstadosDeCarga.tsx";
import {
  buscarCampanhaDemo,
  listarCampanhasDemo,
  type CampanhaDemo,
  type PersonagemDemo,
} from "./funcionalidades/nucleo/demo/campanhas.ts";
import {
  aplicarNoDocumento,
  useConfiguracoes,
} from "./funcionalidades/nucleo/demo/configuracoes.ts";
import { passos, type Passo } from "./funcionalidades/personagem/estado/criacao.ts";
import { useSessao } from "./funcionalidades/nucleo/demo/sessao.ts";
import { Cadastro } from "./funcionalidades/conta/paginas/Cadastro.tsx";
import { Campanhas } from "./funcionalidades/campanhas/paginas/Campanhas.tsx";
import { Catalogo } from "./funcionalidades/plataforma/paginas/Catalogo.tsx";
import { Creditos } from "./funcionalidades/plataforma/paginas/Creditos.tsx";
import { Ficha } from "./funcionalidades/personagem/paginas/Ficha.tsx";
import { PaginaDasMagias } from "./funcionalidades/magias/paginas/PaginaDasMagias.tsx";
import { Mesa } from "./funcionalidades/mesa/paginas/Mesa.tsx";
import { EditorDeCena } from "./funcionalidades/mestre/paginas/EditorDeCena.tsx";
import { EspacoDoMestre } from "./funcionalidades/mestre/paginas/EspacoDoMestre.tsx";
import { Roteiro } from "./funcionalidades/mestre/paginas/Roteiro.tsx";
import { PainelDoMestre } from "./funcionalidades/mestre/paginas/PainelDoMestre.tsx";
import { PaginaDoInventario } from "./funcionalidades/inventario/paginas/PaginaDoInventario.tsx";
import { Configuracoes } from "./funcionalidades/configuracoes/paginas/Configuracoes.tsx";
import { CriadorDePersonagem } from "./funcionalidades/personagem/paginas/CriadorDePersonagem.tsx";
import { Entrar } from "./funcionalidades/conta/paginas/Entrar.tsx";
import { NaoEncontrada } from "./funcionalidades/plataforma/paginas/NaoEncontrada.tsx";
import { RecuperarSenha } from "./funcionalidades/conta/paginas/RecuperarSenha.tsx";
import { SelecaoDePersonagem } from "./funcionalidades/campanhas/paginas/SelecaoDePersonagem.tsx";
import { TelaInicial } from "./funcionalidades/conta/paginas/TelaInicial.tsx";

function Raiz() {
  const { t } = useTranslation();
  const titulo = t("app.titulo");
  useEffect(() => {
    document.title = titulo;
  }, [titulo]);
  const tamanhoDoTexto = useConfiguracoes((estado) => estado.tamanhoDoTexto);
  const reduzirAnimacoes = useConfiguracoes((estado) => estado.reduzirAnimacoes);
  useEffect(() => {
    aplicarNoDocumento({ tamanhoDoTexto, reduzirAnimacoes });
  }, [tamanhoDoTexto, reduzirAnimacoes]);
  return <Outlet />;
}

const raiz = createRootRoute({ component: Raiz, notFoundComponent: NaoEncontrada });

/** As telas de dentro só abrem com alguém conectado; sem sessão, vão para Entrar. */
function exigirSessao() {
  if (useSessao.getState().conta === null) {
    // eslint-disable-next-line @typescript-eslint/only-throw-error -- é assim que o roteador redireciona
    throw redirect({ to: "/entrar" });
  }
}

function TextoDeCarga({
  chave,
}: {
  chave:
    | "campanhas.carregando"
    | "selecao.carregando"
    | "ficha.carregando"
    | "inventario.carregando"
    | "magias.carregando"
    | "mestre.carregando";
}) {
  const { t } = useTranslation();
  return <Carregando mensagem={t(chave)} />;
}

function ErroDasCampanhas() {
  const { t } = useTranslation();
  return <ErroDeCarga mensagem={t("campanhas.erroAoCarregar")} />;
}

function CampanhaNaoEncontrada() {
  const { t } = useTranslation();
  return <ErroDeCarga mensagem={t("selecao.naoEncontrada")} />;
}

const rotaDasCampanhas = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas",
  beforeLoad: exigirSessao,
  loader: () => listarCampanhasDemo(),
  component: function TelaDasCampanhas(): ReactElement {
    return <Campanhas campanhas={rotaDasCampanhas.useLoaderData()} />;
  },
  pendingComponent: () => <TextoDeCarga chave="campanhas.carregando" />,
  errorComponent: ErroDasCampanhas,
});

const rotaDaCampanha = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id",
  beforeLoad: exigirSessao,
  loader: async ({ params }) => {
    const campanha = await buscarCampanhaDemo(params.id);
    // eslint-disable-next-line @typescript-eslint/only-throw-error -- é assim que o roteador indica "não encontrado"
    if (campanha === null) throw notFound();
    return campanha;
  },
  component: function TelaDaCampanha(): ReactElement {
    return <SelecaoDePersonagem campanha={rotaDaCampanha.useLoaderData()} />;
  },
  pendingComponent: () => <TextoDeCarga chave="selecao.carregando" />,
  notFoundComponent: CampanhaNaoEncontrada,
  errorComponent: ErroDasCampanhas,
});

function PersonagemNaoEncontrado() {
  const { t } = useTranslation();
  return <ErroDeCarga mensagem={t("ficha.naoEncontrado")} />;
}

interface DadosDaFicha {
  campanha: CampanhaDemo;
  personagem: PersonagemDemo;
}

async function carregarPersonagem(params: {
  id: string;
  personagemId: string;
}): Promise<DadosDaFicha> {
  const campanha = await buscarCampanhaDemo(params.id);
  const personagem = campanha?.personagens.find((item) => item.id === params.personagemId);
  if (campanha === null || personagem === undefined) {
    // eslint-disable-next-line @typescript-eslint/only-throw-error -- é assim que o roteador indica "não encontrado"
    throw notFound();
  }
  return { campanha, personagem };
}

const rotaDaFicha = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/personagens/$personagemId",
  beforeLoad: exigirSessao,
  loader: ({ params }) => carregarPersonagem(params),
  component: function TelaDaFicha(): ReactElement {
    // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
    const { campanha, personagem } = rotaDaFicha.useLoaderData({
      select: (dados: DadosDaFicha) => dados,
    });
    return <Ficha campanha={campanha} personagem={personagem} />;
  },
  pendingComponent: () => <TextoDeCarga chave="ficha.carregando" />,
  notFoundComponent: PersonagemNaoEncontrado,
  errorComponent: ErroDasCampanhas,
});

const rotaDoInventario = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/personagens/$personagemId/inventario",
  beforeLoad: exigirSessao,
  loader: ({ params }) => carregarPersonagem(params),
  component: function TelaDoInventario(): ReactElement {
    // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
    const { campanha, personagem } = rotaDoInventario.useLoaderData({
      select: (dados: DadosDaFicha) => dados,
    });
    return <PaginaDoInventario campanha={campanha} personagem={personagem} />;
  },
  pendingComponent: () => <TextoDeCarga chave="inventario.carregando" />,
  notFoundComponent: PersonagemNaoEncontrado,
  errorComponent: ErroDasCampanhas,
});

const rotaDasMagias = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/personagens/$personagemId/magias",
  beforeLoad: exigirSessao,
  loader: ({ params }) => carregarPersonagem(params),
  component: function TelaDasMagias(): ReactElement {
    // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
    const { campanha, personagem } = rotaDasMagias.useLoaderData({
      select: (dados: DadosDaFicha) => dados,
    });
    return <PaginaDasMagias campanha={campanha} personagem={personagem} />;
  },
  pendingComponent: () => <TextoDeCarga chave="magias.carregando" />,
  notFoundComponent: PersonagemNaoEncontrado,
  errorComponent: ErroDasCampanhas,
});

function TelaDaMesa(): ReactElement {
  // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
  const { campanha, personagem } = rotaDaMesa.useLoaderData({
    select: (dados: DadosDaFicha) => dados,
  });
  const { tokens } = rotaDaMesa.useSearch({ select: (busca: { tokens: number }) => busca });
  return <Mesa campanha={campanha} personagem={personagem} extras={tokens} />;
}

const rotaDaMesa = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/mesa/$personagemId",
  // ?tokens=200 enche a cena de criaturas para medir o desempenho do mapa.
  validateSearch: (busca: Record<string, unknown>): { tokens: number } => {
    const tokens = Number(busca["tokens"]);
    return { tokens: Number.isInteger(tokens) && tokens > 0 ? Math.min(tokens, 500) : 0 };
  },
  beforeLoad: exigirSessao,
  loader: ({ params }) => carregarPersonagem(params),
  component: TelaDaMesa,
  pendingComponent: () => <TextoDeCarga chave="ficha.carregando" />,
  notFoundComponent: PersonagemNaoEncontrado,
  errorComponent: ErroDasCampanhas,
});

function TelaDoEditor(): ReactElement {
  // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
  const campanha = rotaDoEditor.useLoaderData({ select: (dados: CampanhaDemo) => dados });
  return <EditorDeCena campanha={campanha} />;
}

const rotaDoEditor = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/editor",
  beforeLoad: exigirSessao,
  loader: async ({ params }): Promise<CampanhaDemo> => {
    const campanha = await buscarCampanhaDemo(params.id);
    if (campanha === null) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error -- é assim que o roteador indica "não encontrado"
      throw notFound();
    }
    return campanha;
  },
  component: TelaDoEditor,
  pendingComponent: () => <TextoDeCarga chave="selecao.carregando" />,
  notFoundComponent: CampanhaNaoEncontrada,
  errorComponent: ErroDasCampanhas,
});

function TelaDaMesaDoMestre(): ReactElement {
  // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
  const campanha = rotaDaMesaDoMestre.useLoaderData({ select: (dados: CampanhaDemo) => dados });
  return <Mesa campanha={campanha} />;
}

const rotaDaMesaDoMestre = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/mesa",
  beforeLoad: exigirSessao,
  loader: async ({ params }): Promise<CampanhaDemo> => {
    const campanha = await buscarCampanhaDemo(params.id);
    if (campanha?.papel !== "mestre") {
      // eslint-disable-next-line @typescript-eslint/only-throw-error -- é assim que o roteador indica "não encontrado"
      throw notFound();
    }
    return campanha;
  },
  component: TelaDaMesaDoMestre,
  pendingComponent: () => <TextoDeCarga chave="selecao.carregando" />,
  notFoundComponent: CampanhaNaoEncontrada,
  errorComponent: ErroDasCampanhas,
});

function TelaDoPainel(): ReactElement {
  // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
  const campanha = rotaDoPainel.useLoaderData({ select: (dados: CampanhaDemo) => dados });
  return <PainelDoMestre campanha={campanha} />;
}

const rotaDoPainel = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/painel",
  beforeLoad: exigirSessao,
  loader: async ({ params }): Promise<CampanhaDemo> => {
    const campanha = await buscarCampanhaDemo(params.id);
    if (campanha === null) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error -- é assim que o roteador indica "não encontrado"
      throw notFound();
    }
    return campanha;
  },
  component: TelaDoPainel,
  pendingComponent: () => <TextoDeCarga chave="selecao.carregando" />,
  notFoundComponent: CampanhaNaoEncontrada,
  errorComponent: ErroDasCampanhas,
});

function TelaDoEspacoDoMestre(): ReactElement {
  // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
  const campanha = rotaDoEspacoDoMestre.useLoaderData({ select: (dados: CampanhaDemo) => dados });
  return (
    <EspacoDoMestre campanha={campanha}>
      <Roteiro />
    </EspacoDoMestre>
  );
}

const rotaDoEspacoDoMestre = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/mestre",
  beforeLoad: exigirSessao,
  loader: async ({ params }): Promise<CampanhaDemo> => {
    const campanha = await buscarCampanhaDemo(params.id);
    if (campanha?.papel !== "mestre") {
      // eslint-disable-next-line @typescript-eslint/only-throw-error -- é assim que o roteador indica "não encontrado"
      throw notFound();
    }
    return campanha;
  },
  component: TelaDoEspacoDoMestre,
  pendingComponent: () => <TextoDeCarga chave="mestre.carregando" />,
  notFoundComponent: CampanhaNaoEncontrada,
  errorComponent: ErroDasCampanhas,
});

function ehPasso(valor: unknown): valor is Passo {
  return typeof valor === "string" && (passos as readonly string[]).includes(valor);
}

function TelaDoCriador(): ReactElement {
  // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
  const campanha = rotaDoCriador.useLoaderData({ select: (dados: CampanhaDemo) => dados });
  const { passo } = rotaDoCriador.useSearch({ select: (busca: { passo: Passo }) => busca });
  return <CriadorDePersonagem campanha={campanha} passo={passo} />;
}

const rotaDoCriador = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/novo-personagem",
  validateSearch: (busca: Record<string, unknown>): { passo: Passo } => ({
    passo: ehPasso(busca["passo"]) ? busca["passo"] : "raca",
  }),
  beforeLoad: exigirSessao,
  loader: async ({ params }): Promise<CampanhaDemo> => {
    const campanha = await buscarCampanhaDemo(params.id);
    if (campanha === null) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error -- é assim que o roteador indica "não encontrado"
      throw notFound();
    }
    return campanha;
  },
  component: TelaDoCriador,
  pendingComponent: () => <TextoDeCarga chave="selecao.carregando" />,
  notFoundComponent: CampanhaNaoEncontrada,
  errorComponent: ErroDasCampanhas,
});

const rotaDasConfiguracoes = createRoute({
  getParentRoute: () => raiz,
  path: "/configuracoes",
  beforeLoad: exigirSessao,
  component: Configuracoes,
});

const arvore = raiz.addChildren([
  createRoute({ getParentRoute: () => raiz, path: "/", component: TelaInicial }),
  createRoute({ getParentRoute: () => raiz, path: "/entrar", component: Entrar }),
  createRoute({ getParentRoute: () => raiz, path: "/cadastro", component: Cadastro }),
  createRoute({ getParentRoute: () => raiz, path: "/recuperar-senha", component: RecuperarSenha }),
  rotaDasCampanhas,
  rotaDaCampanha,
  rotaDoCriador,
  rotaDaFicha,
  rotaDoInventario,
  rotaDasMagias,
  rotaDaMesa,
  rotaDaMesaDoMestre,
  rotaDoEditor,
  rotaDasConfiguracoes,
  rotaDoPainel,
  rotaDoEspacoDoMestre,
  createRoute({ getParentRoute: () => raiz, path: "/catalogo", component: Catalogo }),
  createRoute({ getParentRoute: () => raiz, path: "/creditos", component: Creditos }),
]);

/** O app usa o histórico do navegador; os testes passam um histórico em memória. */
export function criarRoteador(historico?: RouterHistory) {
  return createRouter({
    routeTree: arvore,
    // Mostra o carregamento logo, para o protótipo exibir esse estado.
    defaultPendingMs: 150,
    defaultPendingMinMs: 300,
    ...(historico === undefined ? {} : { history: historico }),
  });
}

export type Roteador = ReturnType<typeof criarRoteador>;

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof criarRoteador>;
  }
}
