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
import { useId, useState, type ReactNode } from "react";

/*
 * Catálogo dos componentes do tema. Serve para revisão visual,
 * para o teste de contraste (axe) e para a regressão de capturas de tela.
 * Os textos ainda estão fixos aqui; a issue #4 os move para o arquivo de tradução.
 */

const cores = [
  { nome: "Pedra", classe: "bg-pedra", uso: "Fundo do HUD" },
  { nome: "Couro", classe: "bg-couro", uso: "Janelas e cartões" },
  { nome: "Ouro", classe: "bg-ouro", uso: "Molduras e destaque" },
  { nome: "Pergaminho", classe: "bg-pergaminho", uso: "Texto principal" },
  { nome: "Vida", classe: "bg-vida", uso: "Pontos de vida e dano" },
  { nome: "Magia", classe: "bg-magia", uso: "Espaços de magia e alcance" },
  { nome: "Cura", classe: "bg-cura", uso: "Cura e sucesso" },
] as const;

const raridades = [
  { nome: "Comum", classe: "text-raridade-comum" },
  { nome: "Incomum", classe: "text-raridade-incomum" },
  { nome: "Raro", classe: "text-raridade-raro" },
  { nome: "Muito raro", classe: "text-raridade-muito-raro" },
  { nome: "Lendário", classe: "text-raridade-lendario" },
] as const;

const variantes = ["primario", "secundario", "perigo", "fantasma"] as const;
const nomesDasVariantes: Record<(typeof variantes)[number], string> = {
  primario: "Primário",
  secundario: "Secundário",
  perigo: "Perigo",
  fantasma: "Fantasma",
};

function gruposDeExemplo(registrar: (acao: string) => void): GrupoDeMenu[] {
  return [
    {
      id: "acoes",
      titulo: "Ações",
      itens: [
        {
          id: "atacar",
          rotulo: "Atacar com espada longa",
          detalhe: "1 ação",
          perigo: true,
          aoSelecionar: () => {
            registrar("Atacar com espada longa");
          },
        },
        {
          id: "misseis",
          rotulo: "Mísseis Mágicos",
          detalhe: "1 ação",
          desabilitado: true,
          motivo: "Sem espaços de magia de 1º nível",
          aoSelecionar: () => {
            registrar("Mísseis Mágicos");
          },
        },
      ],
    },
    {
      id: "outros",
      itens: [
        {
          id: "examinar",
          rotulo: "Examinar",
          aoSelecionar: () => {
            registrar("Examinar");
          },
        },
      ],
    },
  ];
}

export function Catalogo() {
  const [ultimaAcao, setUltimaAcao] = useState<string | null>(null);
  const grupos = gruposDeExemplo(setUltimaAcao);

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 p-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-titulo text-3xl font-bold tracking-wide text-ouro">
          Catálogo de componentes
        </h1>
        <p className="text-pergaminho-suave">
          Tema visual da plataforma. Página de revisão, sem dados de jogo.
        </p>
      </header>

      <Secao titulo="Cores">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {cores.map((cor) => (
            <li key={cor.nome} className="flex flex-col gap-1">
              <span
                aria-hidden="true"
                className={`h-14 rounded-sm border border-ouro-escuro ${cor.classe}`}
              />
              <span className="font-semibold">{cor.nome}</span>
              <span className="text-xs text-pergaminho-suave">{cor.uso}</span>
            </li>
          ))}
        </ul>
        <ul className="mt-4 flex flex-wrap gap-6" aria-label="Raridades">
          {raridades.map((raridade) => (
            <li key={raridade.nome} className={`font-titulo font-semibold ${raridade.classe}`}>
              {raridade.nome}
            </li>
          ))}
        </ul>
      </Secao>

      <Secao titulo="Tipografia">
        <div className="flex flex-col gap-3">
          <p className="font-titulo text-2xl text-ouro">Cinzel: títulos e nomes</p>
          <p className="font-narrativa text-xl">
            EB Garamond: a porta range e revela uma cripta coberta de poeira.
          </p>
          <p className="font-interface text-sm">Inter: menus, números e rótulos. 12 PV · CA 16</p>
        </div>
      </Secao>

      <Secao titulo="Botões">
        <div className="flex flex-col gap-4">
          {variantes.map((variante) => (
            <div key={variante} className="flex flex-wrap items-center gap-3">
              <span className="w-28 text-sm text-pergaminho-suave">
                {nomesDasVariantes[variante]}
              </span>
              <Botao variante={variante}>Normal</Botao>
              <Botao variante={variante} disabled>
                Desabilitado
              </Botao>
              <Botao variante={variante} carregando>
                Carregando
              </Botao>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <span className="w-28 text-sm text-pergaminho-suave">Tamanhos</span>
            <Botao tamanho="pequeno">Pequeno</Botao>
            <Botao tamanho="medio">Médio</Botao>
            <Botao tamanho="grande">Grande</Botao>
          </div>
          <p className="text-sm text-pergaminho-suave">
            Para ver o estado de foco, navegue com a tecla Tab.
          </p>
        </div>
      </Secao>

      <Secao titulo="Ícones">
        <ul className="flex flex-wrap gap-3" aria-label="Ícones disponíveis">
          {nomesDosIcones.map((nome) => (
            <li key={nome}>
              <Dica conteudo={nome}>
                <span
                  tabIndex={0}
                  className="flex size-11 items-center justify-center rounded-sm border border-ouro-escuro bg-couro"
                >
                  <Icone nome={nome} rotulo={nome} className="size-7" />
                </span>
              </Dica>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          <Botao variante="secundario">
            <Icone nome="atacar" categoria="ataque" />
            Atacar
          </Botao>
          <Botao variante="secundario">
            <Icone nome="magia" categoria="magia" />
            Magias
          </Botao>
          <Botao variante="secundario">
            <Icone nome="pocao" categoria="item" />
            Inventário
          </Botao>
        </div>
      </Secao>

      <Secao titulo="Dicas">
        <div className="flex flex-wrap items-center gap-3">
          <Dica conteudo="Ataque corpo a corpo com a arma equipada.">
            <Botao variante="secundario">Passe o mouse ou use Tab</Botao>
          </Dica>
          <Dica
            lado="right"
            conteudo={
              <span className="flex flex-col gap-1">
                <span className="font-titulo text-ouro">Mísseis Mágicos</span>
                <span>3 dardos de força, 1d4 + 1 de dano cada. Sempre acertam.</span>
              </span>
            }
          >
            <Botao variante="secundario">Dica com título</Botao>
          </Dica>
        </div>
      </Secao>

      <Secao titulo="Menus">
        <div className="flex flex-wrap items-center gap-6">
          <MenuDeAcoes grupos={grupos} rotulo="Ações para Goblin">
            <Botao variante="perigo">Goblin (clique)</Botao>
          </MenuDeAcoes>
          <MenuContextual grupos={grupos} rotulo="Ações para Baú">
            <div
              tabIndex={0}
              className="rounded-sm border border-dashed border-ouro-escuro px-6 py-4 text-sm text-pergaminho-suave"
            >
              Baú (botão direito)
            </div>
          </MenuContextual>
          <p role="status" className="text-sm text-pergaminho-suave">
            {ultimaAcao === null ? "Nenhuma ação escolhida." : `Ação escolhida: ${ultimaAcao}`}
          </p>
        </div>
      </Secao>

      <Secao titulo="Barras de vida">
        <div className="grid max-w-md gap-3">
          <BarraDeVida atual={20} maximo={20} rotulo="Vida de Thorin (cheia)" />
          <BarraDeVida atual={9} maximo={20} rotulo="Vida de Thorin (ferido)" />
          <BarraDeVida atual={3} maximo={20} rotulo="Vida de Thorin (crítico)" />
          <BarraDeVida
            atual={14}
            maximo={20}
            temporarios={5}
            rotulo="Vida de Thorin (com temporários)"
          />
          <BarraDeVida atual={0} maximo={20} rotulo="Vida de Thorin (caído)" />
          <BarraDeVida atual={6} maximo={30} rotulo="Vida do Ogro" ocultarNumeros />
          <BarraDeVida atual={7} maximo={12} rotulo="Vida pequena" tamanho="pequeno" />
        </div>
      </Secao>

      <Secao titulo="Painéis">
        <div className="grid gap-6 md:grid-cols-3">
          <Painel titulo="Couro">Janelas, cartões e menus usam a superfície de couro.</Painel>
          <Painel titulo="Pergaminho" superficie="pergaminho">
            <p>O diário e os textos narrativos usam pergaminho.</p>
            <Botao variante="secundario" tamanho="pequeno" className="mt-3">
              Ler o diário
            </Botao>
          </Painel>
          <Painel titulo="Erro" role="alert" className="border-vida-clara">
            <p className="text-vida-clara">Não foi possível carregar a campanha.</p>
            <Botao variante="secundario" tamanho="pequeno" className="mt-3">
              Tentar de novo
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
