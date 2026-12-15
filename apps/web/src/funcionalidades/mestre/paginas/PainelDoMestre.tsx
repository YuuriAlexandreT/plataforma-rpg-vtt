import { Link, useNavigate } from "@tanstack/react-router";
import { Abas, AreaDeTexto, Botao, CampoDeTexto, cn, Icone, Painel } from "@vtt/ui";
import { useState, type DragEvent } from "react";
import { useTranslation } from "react-i18next";
import { Fundo } from "../../nucleo/componentes/Fundo.tsx";
import type { CampanhaDemo } from "../../nucleo/demo/campanhas.ts";
import { useEditor } from "../estado/editor.ts";
import {
  bibliotecaDeCriaturas,
  criaturaDaBiblioteca,
  dificuldade,
  grupoDaCripta,
  orcamentoDoGrupo,
  usePainel,
  xpDoEncontro,
  type Dificuldade,
  type Encontro,
  type Orcamento,
} from "../estado/painel.ts";

type AbaDoPainel = "encontros" | "grupo" | "notas";

const TIPO_ARRASTADO = "application/x-vtt-criatura";

const orcamento = orcamentoDoGrupo(grupoDaCripta.map((personagem) => personagem.nivel));

const corDaDificuldade: Record<Dificuldade, string> = {
  vazio: "border-ouro-escuro text-pergaminho-suave",
  baixa: "border-cura text-cura-clara",
  moderada: "border-ouro text-ouro-claro",
  alta: "border-vida text-vida-clara",
  acimaDoOrcamento: "border-vida-clara bg-vida/30 text-pergaminho",
};

/** Painel do Mestre (issue #7, parte 3): encontros, grupo e notas secretas da campanha. */
export function PainelDoMestre({ campanha }: { campanha: CampanhaDemo }) {
  const { t } = useTranslation();
  const [aba, setAba] = useState<AbaDoPainel>("encontros");
  return (
    <Fundo>
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-6">
        <p className="rounded-sm bg-magia/20 px-3 py-1 text-center text-xs">{t("painel.demo")}</p>
        <Link
          to="/campanhas/$id"
          params={{ id: campanha.id }}
          className="self-start text-sm text-pergaminho-suave underline hover:text-ouro-claro"
        >
          {t("editor.voltar")}
        </Link>
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p data-sem-traducao className="font-semibold text-ouro-claro">
              {campanha.nome}
            </p>
            <h1 className="font-titulo text-3xl font-bold tracking-wide text-ouro">
              {t("painel.titulo")}
            </h1>
          </div>
          <Botao comoFilho variante="secundario">
            <Link to="/campanhas/$id/editor" params={{ id: campanha.id }}>
              {t("selecao.abrirEditor")}
            </Link>
          </Botao>
        </header>
        <Abas
          rotulo={t("painel.abas.rotulo")}
          valor={aba}
          aoMudar={setAba}
          abas={[
            {
              valor: "encontros",
              rotulo: t("painel.abas.encontros"),
              conteudo: <Encontros campanhaId={campanha.id} />,
            },
            { valor: "grupo", rotulo: t("painel.abas.grupo"), conteudo: <Grupo /> },
            { valor: "notas", rotulo: t("painel.abas.notas"), conteudo: <Notas /> },
          ]}
        />
      </main>
    </Fundo>
  );
}

function SeloDeDificuldade({ valor }: { valor: Dificuldade }) {
  const { t } = useTranslation();
  return (
    <span
      className={cn(
        "rounded-sm border px-2 py-0.5 text-xs whitespace-nowrap",
        corDaDificuldade[valor],
      )}
    >
      {t(`painel.dificuldade.${valor}`)}
    </span>
  );
}

function Encontros({ campanhaId }: { campanhaId: string }) {
  const { t } = useTranslation();
  const encontros = usePainel((estado) => estado.encontros);
  const escolhido = usePainel((estado) => estado.escolhido);
  const escolher = usePainel((estado) => estado.escolher);
  const novoEncontro = usePainel((estado) => estado.novoEncontro);
  const encontro = encontros.find((item) => item.id === escolhido);
  return (
    <div className="grid gap-4 pt-4 lg:grid-cols-[16rem_1fr_18rem]">
      <section aria-labelledby="titulo-encontros" className="flex flex-col gap-2">
        <h2 id="titulo-encontros" className="font-semibold text-ouro">
          {t("painel.encontros.titulo")}
        </h2>
        <ul className="flex flex-col gap-2">
          {encontros.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-current={item.id === escolhido ? "true" : undefined}
                onClick={() => {
                  escolher(item.id);
                }}
                className={cn(
                  "flex w-full flex-col items-start gap-1 rounded-sm border bg-pedra/80 p-3 text-left",
                  "hover:border-ouro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
                  item.id === escolhido ? "border-ouro bg-couro-claro" : "border-ouro-escuro",
                )}
              >
                <span data-sem-traducao>{item.nome}</span>{" "}
                <SeloDeDificuldade valor={dificuldade(xpDoEncontro(item), orcamento)} />
              </button>
            </li>
          ))}
        </ul>
        <Botao
          variante="secundario"
          tamanho="pequeno"
          className="self-start"
          onClick={() => {
            novoEncontro(t("painel.encontros.novoNome"));
          }}
        >
          {t("painel.encontros.novo")}
        </Botao>
      </section>

      {encontro === undefined ? (
        <p className="text-pergaminho-suave">{t("painel.encontros.nenhum")}</p>
      ) : (
        <DetalheDoEncontro encontro={encontro} campanhaId={campanhaId} />
      )}

      <Biblioteca encontroId={encontro?.id ?? null} />
    </div>
  );
}

/** Barra com as faixas do orçamento e onde o encontro cai nelas. */
function MedidorDeDificuldade({ xp, orcamento }: { xp: number; orcamento: Orcamento }) {
  const { t } = useTranslation();
  const teto = Math.max(orcamento.alta * 1.25, xp);
  const posicao = (valor: number) => `${String(Math.min((valor / teto) * 100, 100))}%`;
  const valor = dificuldade(xp, orcamento);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-sm text-ouro">{t("painel.encontros.dificuldade")}</span>
        <SeloDeDificuldade valor={valor} />
      </div>
      <div aria-hidden="true" className="relative h-3 rounded-sm bg-pedra">
        <div
          className="absolute inset-y-0 left-0 rounded-l-sm bg-cura/50"
          style={{ width: posicao(orcamento.baixa) }}
        />
        <div
          className="absolute inset-y-0 bg-ouro/40"
          style={{
            left: posicao(orcamento.baixa),
            width: `calc(${posicao(orcamento.moderada)} - ${posicao(orcamento.baixa)})`,
          }}
        />
        <div
          className="absolute inset-y-0 bg-vida/50"
          style={{
            left: posicao(orcamento.moderada),
            width: `calc(${posicao(orcamento.alta)} - ${posicao(orcamento.moderada)})`,
          }}
        />
        <div
          className="absolute -inset-y-1 w-1 rounded-sm bg-pergaminho"
          style={{ left: posicao(xp) }}
        />
      </div>
      <p className="text-sm">
        {t("painel.encontros.xp", {
          xp,
          baixa: orcamento.baixa,
          moderada: orcamento.moderada,
          alta: orcamento.alta,
        })}
      </p>
    </div>
  );
}

function DetalheDoEncontro({ encontro, campanhaId }: { encontro: Encontro; campanhaId: string }) {
  const { t } = useTranslation();
  const navegar = useNavigate();
  const ajustar = usePainel((estado) => estado.ajustar);
  const renomear = usePainel((estado) => estado.renomear);
  const apagar = usePainel((estado) => estado.apagarEncontro);
  const [sobre, setSobre] = useState(false);
  const xp = xpDoEncontro(encontro);
  const linhas = Object.entries(encontro.criaturas).flatMap(([id, quantidade]) => {
    const criatura = criaturaDaBiblioteca(id);
    return criatura === undefined ? [] : [{ criatura, quantidade }];
  });

  function aoSoltar(evento: DragEvent<HTMLElement>) {
    evento.preventDefault();
    setSobre(false);
    const id = evento.dataTransfer.getData(TIPO_ARRASTADO);
    if (id !== "") ajustar(encontro.id, id, 1);
  }

  function levarParaOEditor() {
    const lista = linhas.flatMap(({ criatura, quantidade }) =>
      Array.from({ length: quantidade }, (_, i) => ({
        criatura: criatura.noEditor,
        nome: quantidade > 1 ? `${criatura.nome} ${String(i + 1)}` : criatura.nome,
      })),
    );
    useEditor.getState().adicionarCriaturas(lista);
    void navegar({ to: "/campanhas/$id/editor", params: { id: campanhaId } });
  }

  return (
    <Painel
      aria-label={t("painel.encontros.detalhe")}
      onDragOver={(evento) => {
        if (evento.dataTransfer.types.includes(TIPO_ARRASTADO)) {
          evento.preventDefault();
          setSobre(true);
        }
      }}
      onDragLeave={() => {
        setSobre(false);
      }}
      onDrop={aoSoltar}
      className={cn("flex flex-col gap-4", sobre && "outline-2 outline-ouro-claro outline-dashed")}
    >
      <CampoDeTexto
        rotulo={t("painel.encontros.nome")}
        value={encontro.nome}
        onChange={(evento) => {
          renomear(encontro.id, evento.target.value);
        }}
      />
      <MedidorDeDificuldade xp={xp} orcamento={orcamento} />
      <section aria-labelledby="titulo-criaturas" className="flex flex-col gap-2">
        <h3 id="titulo-criaturas" className="font-semibold text-ouro">
          {t("painel.encontros.criaturas")}
        </h3>
        {linhas.length === 0 ? (
          <p className="rounded-sm border border-dashed border-ouro-escuro p-4 text-center text-sm text-pergaminho-suave">
            {t("painel.encontros.vazio")}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {linhas.map(({ criatura, quantidade }) => (
              <li
                key={criatura.id}
                className="flex items-center gap-3 rounded-sm border border-ouro-escuro bg-pedra/80 p-2"
              >
                <Icone nome={criatura.icone} className="size-8 text-ouro-claro" />
                <span className="flex-1">
                  <span data-sem-traducao>{criatura.nome}</span>{" "}
                  <span className="text-xs text-pergaminho-suave">
                    {t("painel.biblioteca.xpCada", { xp: criatura.xp })}
                  </span>
                </span>
                <Botao
                  tamanho="pequeno"
                  variante="secundario"
                  onClick={() => {
                    ajustar(encontro.id, criatura.id, -1);
                  }}
                >
                  <span aria-hidden="true" data-sem-traducao className="text-lg leading-none">
                    −
                  </span>
                  <span className="sr-only">
                    {t("painel.encontros.menos", { nome: criatura.nome })}
                  </span>
                </Botao>
                <span
                  aria-hidden="true"
                  data-sem-traducao
                  className="w-6 text-center font-semibold text-lg"
                >
                  {quantidade}
                </span>
                <span className="sr-only">
                  {t("painel.encontros.quantidade", { quantidade, nome: criatura.nome })}
                </span>
                <Botao
                  tamanho="pequeno"
                  variante="secundario"
                  onClick={() => {
                    ajustar(encontro.id, criatura.id, 1);
                  }}
                >
                  <span aria-hidden="true" className="text-lg leading-none">
                    +
                  </span>
                  <span className="sr-only">
                    {t("painel.encontros.mais", { nome: criatura.nome })}
                  </span>
                </Botao>
              </li>
            ))}
          </ul>
        )}
      </section>
      <div className="flex flex-wrap gap-2">
        <Botao disabled={linhas.length === 0} onClick={levarParaOEditor}>
          {t("painel.encontros.levar")}
        </Botao>
        <Botao
          variante="secundario"
          onClick={() => {
            apagar(encontro.id);
          }}
        >
          {t("painel.encontros.apagar")}
        </Botao>
      </div>
    </Painel>
  );
}

function Biblioteca({ encontroId }: { encontroId: string | null }) {
  const { t } = useTranslation();
  const ajustar = usePainel((estado) => estado.ajustar);
  const [busca, setBusca] = useState("");
  const termo = busca.trim().toLocaleLowerCase("pt-BR");
  const visiveis = bibliotecaDeCriaturas.filter(
    (criatura) =>
      termo === "" ||
      criatura.nome.toLocaleLowerCase("pt-BR").includes(termo) ||
      criatura.tipo.toLocaleLowerCase("pt-BR").includes(termo),
  );
  return (
    <section aria-labelledby="titulo-biblioteca" className="flex flex-col gap-3">
      <h2 id="titulo-biblioteca" className="font-semibold text-ouro">
        {t("painel.biblioteca.titulo")}
      </h2>
      <p className="text-xs text-pergaminho-suave">{t("painel.biblioteca.dica")}</p>
      <CampoDeTexto
        rotulo={t("painel.biblioteca.buscar")}
        type="search"
        value={busca}
        onChange={(evento) => {
          setBusca(evento.target.value);
        }}
      />
      <ul className="flex flex-col gap-2">
        {visiveis.map((criatura) => (
          <li
            key={criatura.id}
            draggable
            onDragStart={(evento) => {
              evento.dataTransfer.setData(TIPO_ARRASTADO, criatura.id);
              evento.dataTransfer.effectAllowed = "copy";
            }}
            className="flex cursor-grab items-center gap-2 rounded-sm border border-ouro-escuro bg-pedra/80 p-2 active:cursor-grabbing"
          >
            <Icone nome={criatura.icone} className="size-8 text-ouro-claro" />
            <span className="flex flex-1 flex-col">
              <span data-sem-traducao>{criatura.nome}</span>
              <span className="text-xs text-pergaminho-suave">
                {t("painel.biblioteca.detalhe", { nd: criatura.nd, xp: criatura.xp })}{" "}
                <span data-sem-traducao>{criatura.tipo}</span>
              </span>
            </span>
            <Botao
              tamanho="pequeno"
              variante="secundario"
              disabled={encontroId === null}
              onClick={() => {
                if (encontroId !== null) ajustar(encontroId, criatura.id, 1);
              }}
            >
              <span aria-hidden="true" className="text-lg leading-none">
                +
              </span>
              <span className="sr-only">
                {t("painel.biblioteca.adicionar", { nome: criatura.nome })}
              </span>
            </Botao>
          </li>
        ))}
      </ul>
      {visiveis.length === 0 && (
        <p className="text-sm text-pergaminho-suave">{t("painel.biblioteca.nada")}</p>
      )}
    </section>
  );
}

function Grupo() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-4 pt-4">
      <table className="w-full max-w-2xl border-collapse text-left">
        <caption className="pb-2 text-left font-semibold text-ouro">
          {t("painel.grupo.titulo")}
        </caption>
        <thead>
          <tr className="border-b border-ouro-escuro text-sm text-pergaminho-suave">
            <th scope="col" className="py-2">
              {t("painel.grupo.personagem")}
            </th>
            <th scope="col">{t("painel.grupo.classe")}</th>
            <th scope="col">{t("painel.grupo.nivel")}</th>
            <th scope="col">{t("painel.grupo.jogador")}</th>
          </tr>
        </thead>
        <tbody>
          {grupoDaCripta.map((personagem) => (
            <tr key={personagem.nome} className="border-b border-ouro-escuro/50">
              <td data-sem-traducao className="py-2">
                {personagem.nome}
              </td>
              <td data-sem-traducao>{personagem.classe}</td>
              <td>{personagem.nivel}</td>
              <td data-sem-traducao>{personagem.jogador}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm">
        {t("painel.grupo.orcamento", {
          baixa: orcamento.baixa,
          moderada: orcamento.moderada,
          alta: orcamento.alta,
        })}
      </p>
    </div>
  );
}

function Notas() {
  const { t } = useTranslation();
  const notas = usePainel((estado) => estado.notas);
  const escrever = usePainel((estado) => estado.escreverNotas);
  return (
    <div className="flex max-w-3xl flex-col gap-2 pt-4">
      <AreaDeTexto
        rotulo={t("painel.notas.rotulo")}
        ajuda={t("painel.notas.ajuda")}
        rows={10}
        value={notas}
        onChange={(evento) => {
          escrever(evento.target.value);
        }}
      />
    </div>
  );
}
