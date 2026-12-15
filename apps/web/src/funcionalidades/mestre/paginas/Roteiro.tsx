import { AreaDeTexto, Botao, CampoDeSelecao, CampoDeTexto, cn } from "@vtt/ui";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import {
  ALTURA_DO_CARTAO,
  LARGURA_DO_CARTAO,
  pontosDaSeta,
  tiposDeCartao,
  useRoteiro,
  type Cartao,
  type TipoDeCartao,
} from "../estado/roteiro.ts";

/** Cada tipo tem cor E forma próprias: a cor nunca é o único sinal. */
const estiloDoTipo: Record<TipoDeCartao, { borda: string; texto: string; marca: string }> = {
  local: { borda: "border-cura", texto: "text-cura-clara", marca: "size-2.5 rounded-full bg-cura" },
  cena: { borda: "border-ouro", texto: "text-ouro-claro", marca: "size-2.5 bg-ouro" },
  npc: { borda: "border-magia", texto: "text-magia-clara", marca: "size-2.5 rotate-45 bg-magia" },
  pista: {
    borda: "border-pergaminho-suave",
    texto: "text-pergaminho",
    marca: "size-2.5 border-2 border-pergaminho",
  },
  encontro: {
    borda: "border-vida-clara",
    texto: "text-vida-clara",
    marca: "size-0 border-x-[5px] border-b-[9px] border-x-transparent border-b-vida-clara",
  },
};

const PASSO_DO_TECLADO = 16;

function MarcaDoTipo({ tipo }: { tipo: TipoDeCartao }) {
  return (
    <span aria-hidden="true" className={cn("inline-block shrink-0", estiloDoTipo[tipo].marca)} />
  );
}

/**
 * Roteiro da aventura (issue #7): cartões ligados por setas. Arrastar move um
 * cartão; com ele em foco, as setas do teclado também movem.
 */
export function Roteiro() {
  const { t } = useTranslation();
  const cartoes = useRoteiro((estado) => estado.cartoes);
  const ligacoes = useRoteiro((estado) => estado.ligacoes);
  const selecionado = useRoteiro((estado) => estado.selecionado);
  const selecionar = useRoteiro((estado) => estado.selecionar);
  const mover = useRoteiro((estado) => estado.mover);
  const adicionar = useRoteiro((estado) => estado.adicionar);
  const arrasto = useRef<{ id: string; dx: number; dy: number; moveu: boolean } | null>(null);

  const largura = Math.max(...cartoes.map((cartao) => cartao.x + LARGURA_DO_CARTAO)) + 48;
  const altura = Math.max(...cartoes.map((cartao) => cartao.y + ALTURA_DO_CARTAO)) + 96;
  const porId = new Map(cartoes.map((cartao) => [cartao.id, cartao]));
  const cartaoSelecionado = selecionado === null ? undefined : porId.get(selecionado);

  function aoPressionar(evento: PointerEvent<HTMLButtonElement>, cartao: Cartao) {
    evento.currentTarget.setPointerCapture(evento.pointerId);
    arrasto.current = {
      id: cartao.id,
      dx: evento.clientX - cartao.x,
      dy: evento.clientY - cartao.y,
      moveu: false,
    };
  }

  function aoArrastar(evento: PointerEvent<HTMLButtonElement>) {
    const atual = arrasto.current;
    if (atual === null) return;
    atual.moveu = true;
    mover(atual.id, evento.clientX - atual.dx, evento.clientY - atual.dy);
  }

  function aoSoltar(cartao: Cartao) {
    if (arrasto.current?.moveu !== true) selecionar(cartao.id);
    arrasto.current = null;
  }

  function aoTeclar(evento: KeyboardEvent<HTMLButtonElement>, cartao: Cartao) {
    const passos: Record<string, [number, number]> = {
      ArrowLeft: [-PASSO_DO_TECLADO, 0],
      ArrowRight: [PASSO_DO_TECLADO, 0],
      ArrowUp: [0, -PASSO_DO_TECLADO],
      ArrowDown: [0, PASSO_DO_TECLADO],
    };
    const passo = passos[evento.key];
    if (passo === undefined) return;
    evento.preventDefault();
    mover(cartao.id, cartao.x + passo[0], cartao.y + passo[1]);
  }

  return (
    <div className="flex min-w-0 flex-1">
      <main className="flex min-w-0 flex-1 flex-col gap-4 p-6">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-titulo text-3xl font-bold tracking-wide text-ouro">
              {t("mestre.roteiro.titulo")}
            </h1>
            <p className="text-sm text-pergaminho-suave">{t("mestre.roteiro.comoUsar")}</p>
          </div>
          <p className="text-sm text-pergaminho-suave">
            {t("mestre.roteiro.contagem", { count: cartoes.length })}
          </p>
        </header>

        <div className="relative min-h-0 flex-1 overflow-auto rounded-sm border border-ouro-escuro bg-pedra">
          <div
            role="group"
            aria-label={t("mestre.roteiro.quadro")}
            data-testid="quadro-do-roteiro"
            className="relative"
            style={{ width: largura, height: altura }}
          >
            <svg aria-hidden="true" width={largura} height={altura} className="absolute inset-0">
              <defs>
                <marker
                  id="ponta-da-seta"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto-start-reverse"
                >
                  <path d="M0 0 L10 5 L0 10 z" fill="var(--color-ouro-escuro)" />
                </marker>
              </defs>
              {ligacoes.map(({ de, para }) => {
                const origem = porId.get(de);
                const destino = porId.get(para);
                if (origem === undefined || destino === undefined) return null;
                const { x1, y1, x2, y2 } = pontosDaSeta(origem, destino);
                const horizontal = Math.abs(x2 - x1) >= Math.abs(y2 - y1);
                const caminho = horizontal
                  ? `M${String(x1)} ${String(y1)} C${String((x1 + x2) / 2)} ${String(y1)} ${String((x1 + x2) / 2)} ${String(y2)} ${String(x2)} ${String(y2)}`
                  : `M${String(x1)} ${String(y1)} C${String(x1)} ${String((y1 + y2) / 2)} ${String(x2)} ${String((y1 + y2) / 2)} ${String(x2)} ${String(y2)}`;
                return (
                  <path
                    key={`${de}-${para}`}
                    d={caminho}
                    fill="none"
                    stroke="var(--color-ouro-escuro)"
                    strokeWidth="2"
                    markerEnd="url(#ponta-da-seta)"
                  />
                );
              })}
            </svg>
            {cartoes.map((cartao) => {
              const estilo = estiloDoTipo[cartao.tipo];
              const ativo = cartao.id === selecionado;
              return (
                <button
                  key={cartao.id}
                  type="button"
                  aria-pressed={ativo}
                  onPointerDown={(evento) => {
                    aoPressionar(evento, cartao);
                  }}
                  onPointerMove={aoArrastar}
                  onPointerUp={() => {
                    aoSoltar(cartao);
                  }}
                  onKeyDown={(evento) => {
                    aoTeclar(evento, cartao);
                  }}
                  onClick={(evento) => {
                    // Teclado (Enter/Espaço) chega aqui sem passar pelo ponteiro.
                    if (evento.detail === 0) selecionar(cartao.id);
                  }}
                  style={{
                    left: cartao.x,
                    top: cartao.y,
                    width: LARGURA_DO_CARTAO,
                    height: ALTURA_DO_CARTAO,
                  }}
                  className={cn(
                    "absolute flex touch-none cursor-grab flex-col items-start gap-0.5 rounded-sm px-3 py-2 text-left active:cursor-grabbing",
                    ativo
                      ? "border-2 border-ouro-claro bg-couro-claro"
                      : cn("border bg-couro hover:bg-couro-claro", estilo.borda),
                  )}
                >
                  <span className={cn("flex items-center gap-1.5 text-xs", estilo.texto)}>
                    <MarcaDoTipo tipo={cartao.tipo} />
                    {t(`mestre.tipos.${cartao.tipo}`)}
                  </span>{" "}
                  <span
                    data-sem-traducao
                    className="line-clamp-1 text-sm font-semibold text-pergaminho"
                  >
                    {cartao.titulo}
                  </span>{" "}
                  <span data-sem-traducao className="line-clamp-1 text-xs text-pergaminho-suave">
                    {cartao.resumo}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-pergaminho-suave">{t("mestre.roteiro.novo")}</span>
          {tiposDeCartao.map((tipo) => (
            <Botao
              key={tipo}
              tamanho="pequeno"
              variante="secundario"
              onClick={() => {
                adicionar(tipo, t(`mestre.roteiro.semTitulo.${tipo}`));
              }}
            >
              <MarcaDoTipo tipo={tipo} />
              {t(`mestre.tipos.${tipo}`)}
            </Botao>
          ))}
        </div>
      </main>

      <aside
        aria-label={t("mestre.roteiro.detalhe")}
        className="flex w-88 shrink-0 flex-col gap-4 overflow-y-auto border-l border-ouro-escuro bg-couro p-5"
      >
        {cartaoSelecionado === undefined ? (
          <SemSelecao />
        ) : (
          <DetalheDoCartao key={cartaoSelecionado.id} cartao={cartaoSelecionado} />
        )}
      </aside>
    </div>
  );
}

function SemSelecao() {
  const { t } = useTranslation();
  return (
    <>
      <p className="text-sm text-pergaminho-suave">{t("mestre.roteiro.nenhum")}</p>
      <ul aria-label={t("mestre.roteiro.legenda")} className="flex flex-col gap-2">
        {tiposDeCartao.map((tipo) => (
          <li key={tipo} className="flex items-start gap-2 text-sm">
            <span className={cn("mt-1.5", estiloDoTipo[tipo].texto)}>
              <MarcaDoTipo tipo={tipo} />
            </span>
            <span>
              <span className="font-semibold">{t(`mestre.tipos.${tipo}`)}</span>{" "}
              <span className="text-pergaminho-suave">
                {t(`mestre.roteiro.explicacao.${tipo}`)}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function DetalheDoCartao({ cartao }: { cartao: Cartao }) {
  const { t } = useTranslation();
  const cartoes = useRoteiro((estado) => estado.cartoes);
  const ligacoes = useRoteiro((estado) => estado.ligacoes);
  const editar = useRoteiro((estado) => estado.editar);
  const ligar = useRoteiro((estado) => estado.ligar);
  const desligar = useRoteiro((estado) => estado.desligar);
  const excluir = useRoteiro((estado) => estado.excluir);
  const [destino, setDestino] = useState("");
  const [aviso, setAviso] = useState("");

  const nomeDe = (id: string) => cartoes.find((item) => item.id === id)?.titulo ?? id;
  const saidas = ligacoes.filter((item) => item.de === cartao.id);
  const entradas = ligacoes.filter((item) => item.para === cartao.id);
  const possiveis = cartoes.filter(
    (item) => item.id !== cartao.id && !saidas.some((saida) => saida.para === item.id),
  );

  return (
    <>
      <div className="flex flex-col gap-1">
        <span className={cn("flex items-center gap-1.5 text-xs", estiloDoTipo[cartao.tipo].texto)}>
          <MarcaDoTipo tipo={cartao.tipo} />
          {t(`mestre.tipos.${cartao.tipo}`)}
        </span>
        <h2 data-sem-traducao className="text-xl font-semibold text-ouro-claro">
          {cartao.titulo}
        </h2>
      </div>
      <CampoDeTexto
        rotulo={t("mestre.roteiro.campos.titulo")}
        value={cartao.titulo}
        onChange={(evento) => {
          editar(cartao.id, { titulo: evento.target.value });
        }}
      />
      <CampoDeTexto
        rotulo={t("mestre.roteiro.campos.resumo")}
        value={cartao.resumo}
        onChange={(evento) => {
          editar(cartao.id, { resumo: evento.target.value });
        }}
      />
      <AreaDeTexto
        rotulo={t("mestre.roteiro.campos.lerEmVozAlta")}
        value={cartao.lerEmVozAlta}
        rows={5}
        className="[&_textarea]:font-narrativa [&_textarea]:text-base"
        onChange={(evento) => {
          editar(cartao.id, { lerEmVozAlta: evento.target.value });
        }}
      />
      <AreaDeTexto
        rotulo={t("mestre.roteiro.campos.notas")}
        value={cartao.notas}
        rows={3}
        onChange={(evento) => {
          editar(cartao.id, { notas: evento.target.value });
        }}
      />

      <section aria-labelledby="titulo-ligacoes" className="flex flex-col gap-2">
        <h3 id="titulo-ligacoes" className="text-sm font-semibold text-ouro">
          {t("mestre.roteiro.ligacoes.titulo")}
        </h3>
        {entradas.length > 0 && (
          <p className="text-sm text-pergaminho-suave">
            {t("mestre.roteiro.ligacoes.vemDe", {
              nomes: entradas.map((item) => nomeDe(item.de)).join(", "),
            })}
          </p>
        )}
        {saidas.length === 0 ? (
          <p className="text-sm text-pergaminho-suave">{t("mestre.roteiro.ligacoes.nenhuma")}</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {saidas.map((saida) => (
              <li key={saida.para} className="flex items-center justify-between gap-2 text-sm">
                <span data-sem-traducao>{nomeDe(saida.para)}</span>
                <Botao
                  tamanho="pequeno"
                  variante="fantasma"
                  aria-label={t("mestre.roteiro.ligacoes.desfazerRotulo", {
                    nome: nomeDe(saida.para),
                  })}
                  onClick={() => {
                    desligar(cartao.id, saida.para);
                    setAviso(t("mestre.roteiro.ligacoes.desfeita", { nome: nomeDe(saida.para) }));
                  }}
                >
                  {t("mestre.roteiro.ligacoes.desfazer")}
                </Botao>
              </li>
            ))}
          </ul>
        )}
        <form
          className="flex items-end gap-2"
          onSubmit={(evento) => {
            evento.preventDefault();
            if (destino === "") return;
            if (ligar(cartao.id, destino)) {
              setAviso(t("mestre.roteiro.ligacoes.feita", { nome: nomeDe(destino) }));
              setDestino("");
            }
          }}
        >
          <CampoDeSelecao
            rotulo={t("mestre.roteiro.ligacoes.levaA")}
            value={destino}
            className="flex-1"
            onChange={(evento) => {
              setDestino(evento.target.value);
            }}
          >
            <option value="">{t("mestre.roteiro.ligacoes.escolha")}</option>
            {possiveis.map((item) => (
              <option key={item.id} value={item.id}>
                {item.titulo}
              </option>
            ))}
          </CampoDeSelecao>
          <Botao type="submit" variante="secundario" disabled={destino === ""}>
            {t("mestre.roteiro.ligacoes.ligar")}
          </Botao>
        </form>
        <p role="status" className="min-h-5 text-sm text-ouro-claro">
          {aviso}
        </p>
      </section>

      <Botao
        variante="perigo"
        className="mt-auto self-start"
        onClick={() => {
          excluir(cartao.id);
        }}
      >
        {t("mestre.roteiro.excluir")}
      </Botao>
    </>
  );
}
