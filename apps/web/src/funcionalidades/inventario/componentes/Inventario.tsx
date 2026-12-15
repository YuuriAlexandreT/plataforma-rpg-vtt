import { cn, Dica, Icone, Painel, type NomeDoIcone } from "@vtt/ui";
import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useTranslation } from "react-i18next";
import type { PersonagemDemo } from "../../nucleo/demo/campanhas.ts";
import { classeDeArmadura } from "@vtt/rules-5e";
import {
  cabeNoEspaco,
  capacidadeDeCarga,
  cargaTotal,
  danoMedio,
  destinoAutomatico,
  espacoParaEquipar,
  useBauDa,
  useInventario,
  useInventarioDo,
  type Celula,
  type Espaco,
  type ItemDemo,
  type Lugar,
  type Raridade,
  type ResultadoDaMudanca,
} from "../estado/inventario.ts";

const bordaDaRaridade: Record<Raridade, string> = {
  comum: "border-raridade-comum",
  incomum: "border-raridade-incomum",
  raro: "border-raridade-raro",
  muitoRaro: "border-raridade-muito-raro",
  lendario: "border-raridade-lendario",
};

const textoDaRaridade: Record<Raridade, string> = {
  comum: "text-raridade-comum",
  incomum: "text-raridade-incomum",
  raro: "text-raridade-raro",
  muitoRaro: "text-raridade-muito-raro",
  lendario: "text-raridade-lendario",
};

const fundoDaRaridade: Record<Raridade, string> = {
  comum: "bg-raridade-comum/10",
  incomum: "bg-raridade-incomum/15",
  raro: "bg-raridade-raro/15",
  muitoRaro: "bg-raridade-muito-raro/15",
  lendario: "bg-raridade-lendario/20",
};

/** Ícone de fundo de cada espaço vazio do boneco. */
const iconeDoEspaco: Record<Espaco, NomeDoIcone> = {
  cabeca: "capacete",
  pescoco: "amuleto",
  capa: "manto",
  corpo: "cota-de-malha",
  maos: "luvas",
  pes: "botas",
  anel1: "anel",
  anel2: "anel",
  maoPrincipal: "espada",
  maoSecundaria: "escudo",
  distancia: "arco",
};

const ladoEsquerdo: Espaco[] = ["cabeca", "pescoco", "capa", "corpo"];
const ladoDireito: Espaco[] = ["maos", "pes", "anel1", "anel2"];
const embaixo: Espaco[] = ["maoPrincipal", "maoSecundaria", "distancia"];

const COLUNAS = 6;

function mesmoLugar(a: Lugar | null, b: Lugar): boolean {
  return a !== null && JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Inventário: boneco com os espaços de equipamento, a mochila e o baú do grupo.
 * Arrastar um item o leva para outro lugar; pelo teclado (ou com cliques),
 * selecione o item e depois o lugar. Duplo clique equipa ou guarda.
 */
export function Inventario({
  campanhaId,
  personagem,
  embutido = false,
}: {
  campanhaId: string;
  personagem: PersonagemDemo;
  /** Dentro do painel da mesa: sem o título da página, e a largura vem do painel. */
  embutido?: boolean;
}) {
  const { t, i18n } = useTranslation();
  const inventario = useInventarioDo(personagem);
  const bau = useBauDa(campanhaId);
  const mover = useInventario((estado) => estado.mover);
  const [selecionado, setSelecionado] = useState<Lugar | null>(null);
  const [arrastando, setArrastando] = useState<Lugar | null>(null);
  const [aviso, setAviso] = useState("");
  const kg = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 });

  const pego = selecionado ?? arrastando;
  const itemPego = pego === null ? null : itemEm(pego);

  function itemEm(lugar: Lugar): Celula {
    if (lugar.onde === "espaco") return inventario.equipados[lugar.espaco] ?? null;
    if (lugar.onde === "mochila") return inventario.mochila[lugar.indice] ?? null;
    return bau[lugar.indice] ?? null;
  }

  function nomeDoLugar(lugar: Lugar): string {
    if (lugar.onde === "espaco") return t(`inventario.espacos.${lugar.espaco}`);
    return t(lugar.onde === "mochila" ? "inventario.mochila" : "inventario.bau");
  }

  function anunciar(resultado: ResultadoDaMudanca, destino: Lugar) {
    const nome = resultado.item?.nome ?? "";
    if (resultado.ok) {
      const base = t("inventario.avisos.movido", { item: nome, lugar: nomeDoLugar(destino) });
      setAviso(
        resultado.trocouCom === undefined
          ? base
          : `${base} ${t("inventario.avisos.trocou", { item: resultado.trocouCom.nome })}`,
      );
    } else if (resultado.motivo !== "mesmoLugar" && resultado.motivo !== "vazio") {
      setAviso(
        t(`inventario.avisos.${resultado.motivo}`, { item: nome, lugar: nomeDoLugar(destino) }),
      );
    }
  }

  function moverPara(origem: Lugar, destino: Lugar) {
    anunciar(mover(campanhaId, personagem, origem, destino), destino);
  }

  function aoAtivar(lugar: Lugar) {
    if (selecionado === null) {
      const item = itemEm(lugar);
      if (item === null) return;
      setSelecionado(lugar);
      setAviso(t("inventario.avisos.selecionado", { item: item.nome }));
      return;
    }
    setSelecionado(null);
    if (mesmoLugar(selecionado, lugar)) {
      setAviso(t("inventario.avisos.cancelado"));
      return;
    }
    moverPara(selecionado, lugar);
  }

  /** Duplo clique: equipa o que está fora do boneco; guarda na mochila o que está equipado. */
  function aoAtivarDuasVezes(lugar: Lugar) {
    setSelecionado(null);
    const item = itemEm(lugar);
    if (item === null) return;
    const destino = destinoAutomatico(
      { inventario, bau },
      item,
      lugar.onde === "espaco" ? "mochila" : "equipar",
    );
    if (destino === undefined) {
      setAviso(t("inventario.avisos.semLugar", { item: item.nome }));
      return;
    }
    moverPara(lugar, destino);
  }

  function aceita(lugar: Lugar): boolean {
    if (itemPego === null || pego === null) return false;
    if (lugar.onde === "espaco" && !cabeNoEspaco(itemPego, lugar.espaco)) return false;
    const noLugar = itemEm(lugar);
    if (noLugar !== null && pego.onde === "espaco" && !cabeNoEspaco(noLugar, pego.espaco)) {
      return false;
    }
    return true;
  }

  // Esc larga o item selecionado.
  useEffect(() => {
    if (selecionado === null) return;
    function aoTeclar(evento: globalThis.KeyboardEvent) {
      if (evento.key === "Escape") {
        setSelecionado(null);
        setAviso(t("inventario.avisos.cancelado"));
      }
    }
    window.addEventListener("keydown", aoTeclar);
    return () => {
      window.removeEventListener("keydown", aoTeclar);
    };
  }, [selecionado, t]);

  const ca = classeDeArmadura(personagem, inventario.equipados);
  const carga = cargaTotal(inventario);
  const capacidade = capacidadeDeCarga(personagem.atributos.forca);

  function celula(lugar: Lugar, rotuloDoVazio: string, iconeDoVazio?: NomeDoIcone) {
    return (
      <CelulaDoInventario
        lugar={lugar}
        item={itemEm(lugar)}
        rotuloDoVazio={rotuloDoVazio}
        {...(iconeDoVazio === undefined ? {} : { iconeDoVazio })}
        selecionado={mesmoLugar(selecionado, lugar)}
        destacar={pego === null ? "nada" : aceita(lugar) ? "aceita" : "recusa"}
        comparacao={(item) => comparar(item, lugar)}
        aoAtivar={() => {
          aoAtivar(lugar);
        }}
        aoAtivarDuasVezes={() => {
          aoAtivarDuasVezes(lugar);
        }}
        aoComecarArrasto={() => {
          setSelecionado(null);
          setArrastando(lugar);
        }}
        aoTerminarArrasto={() => {
          setArrastando(null);
        }}
        aoSoltar={() => {
          if (arrastando !== null) moverPara(arrastando, lugar);
          setArrastando(null);
        }}
        podeSoltar={aceita(lugar)}
      />
    );
  }

  function comparar(item: ItemDemo, lugar: Lugar): ReactNode {
    if (lugar.onde === "espaco") {
      return <p className="text-xs text-pergaminho-suave">{t("inventario.dica.equipado")}</p>;
    }
    const espaco = espacoParaEquipar(item, inventario.equipados);
    if (espaco === undefined) return null;
    const atual = inventario.equipados[espaco];
    const caDepois = classeDeArmadura(personagem, {
      ...inventario.equipados,
      [espaco]: item,
    }).total;
    const linhas: string[] = [];
    if (caDepois !== ca.total) {
      linhas.push(t("inventario.dica.ca", { antes: ca.total, depois: caDepois }));
    }
    const novoDano = item.dano === undefined ? undefined : danoMedio(item.dano);
    const danoAtual = atual?.dano === undefined ? undefined : danoMedio(atual.dano);
    if (novoDano !== undefined && (atual === undefined || danoAtual !== undefined)) {
      linhas.push(
        t("inventario.dica.dano", {
          antes: danoAtual === undefined ? "–" : kg.format(danoAtual),
          depois: kg.format(novoDano),
        }),
      );
    }
    return (
      <div className="mt-1 flex flex-col gap-0.5 border-t border-ouro-escuro pt-1 text-xs">
        <p className="text-pergaminho-suave">
          {atual === undefined
            ? t("inventario.dica.espacoVazio", { lugar: t(`inventario.espacos.${espaco}`) })
            : t("inventario.dica.comparado", { item: atual.nome })}
        </p>
        {linhas.map((linha) => (
          <p key={linha} className="font-semibold text-ouro-claro">
            {linha}
          </p>
        ))}
      </div>
    );
  }

  function espacosDoBoneco(lista: Espaco[]) {
    return (
      <ul className="flex flex-col gap-2">
        {lista.map((espaco) => (
          <li key={espaco}>
            {celula(
              { onde: "espaco", espaco },
              t(`inventario.espacos.${espaco}`),
              iconeDoEspaco[espaco],
            )}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="@container flex flex-col gap-6">
      {embutido ? (
        <p className="text-sm text-pergaminho-suave">{t("inventario.comoUsar")}</p>
      ) : (
        <header className="flex flex-col gap-1">
          <h1 className="font-titulo text-3xl font-bold tracking-wide text-ouro">
            {t("inventario.titulo")}
          </h1>
          <p data-sem-traducao className="text-pergaminho-suave">
            {personagem.nome}
          </p>
          <p className="text-sm text-pergaminho-suave">{t("inventario.comoUsar")}</p>
        </header>
      )}

      <p role="status" className="min-h-6 text-sm text-ouro-claro">
        {aviso}
      </p>

      <div className="grid gap-6 @4xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <Painel titulo={t("inventario.equipamento")} aria-label={t("inventario.equipamento")}>
          <div className="flex items-start justify-between gap-3">
            {espacosDoBoneco(ladoEsquerdo)}
            <div className="flex flex-1 flex-col items-center gap-3 pt-6">
              <div
                aria-hidden="true"
                className="flex h-40 w-full items-center justify-center rounded-sm bg-couro/60 @2xl:h-56"
              >
                <Icone nome={personagem.icone} className="size-20 text-ouro-escuro @2xl:size-32" />
              </div>
              <dl className="grid w-full grid-cols-2 gap-2 text-center text-sm">
                <div className="rounded-sm border border-ouro-escuro py-1">
                  <dt className="text-xs text-pergaminho-suave">
                    <abbr title={t("ficha.destaques.ca")} className="no-underline">
                      {t("inventario.ca")}
                    </abbr>
                  </dt>
                  <dd data-sem-traducao className="font-titulo text-xl text-ouro-claro">
                    {ca.total}
                  </dd>
                </div>
                <div className="rounded-sm border border-ouro-escuro py-1">
                  <dt className="text-xs text-pergaminho-suave">{t("inventario.ouro")}</dt>
                  <dd className="font-titulo text-xl text-ouro-claro">
                    {t("inventario.pecasDeOuro", { quantidade: inventario.ouro })}
                  </dd>
                </div>
              </dl>
            </div>
            {espacosDoBoneco(ladoDireito)}
          </div>
          <ul className="mt-4 flex justify-center gap-2">
            {embaixo.map((espaco) => (
              <li key={espaco}>
                {celula(
                  { onde: "espaco", espaco },
                  t(`inventario.espacos.${espaco}`),
                  iconeDoEspaco[espaco],
                )}
              </li>
            ))}
          </ul>
        </Painel>

        <div className="flex flex-col gap-6">
          <Painel titulo={t("inventario.mochila")} aria-label={t("inventario.mochila")}>
            <p className="mb-3 text-sm text-pergaminho-suave">
              {t("inventario.carga", {
                carga: kg.format(carga),
                capacidade: kg.format(capacidade),
              })}
            </p>
            <Grade rotulo={t("inventario.mochila")}>
              {inventario.mochila.map((_, indice) => (
                <li key={indice}>
                  {celula(
                    { onde: "mochila", indice },
                    t("inventario.celulaVazia", {
                      lugar: t("inventario.mochila"),
                      numero: indice + 1,
                    }),
                  )}
                </li>
              ))}
            </Grade>
          </Painel>
          <Painel titulo={t("inventario.bau")} aria-label={t("inventario.bau")}>
            <p className="mb-3 text-sm text-pergaminho-suave">{t("inventario.sobreOBau")}</p>
            <Grade rotulo={t("inventario.bau")}>
              {bau.map((_, indice) => (
                <li key={indice}>
                  {celula(
                    { onde: "bau", indice },
                    t("inventario.celulaVazia", { lugar: t("inventario.bau"), numero: indice + 1 }),
                  )}
                </li>
              ))}
            </Grade>
          </Painel>
        </div>
      </div>
    </div>
  );
}

/**
 * Grade com foco itinerante: Tab entra e sai dela de uma vez, e as setas
 * andam entre as células, como numa grade de jogo.
 */
function Grade({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  const lista = useRef<HTMLUListElement>(null);
  const [ativa, setAtiva] = useState(0);

  // Só a célula ativa entra no Tab; as outras ficam com tabIndex -1.
  useEffect(() => {
    const botoes = lista.current?.querySelectorAll<HTMLButtonElement>("button[data-celula]") ?? [];
    botoes.forEach((botao, indice) => {
      botao.tabIndex = indice === ativa ? 0 : -1;
    });
  });

  function aoTeclar(evento: KeyboardEvent<HTMLUListElement>) {
    const passo: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: COLUNAS,
      ArrowUp: -COLUNAS,
    };
    const deslocamento = passo[evento.key];
    if (deslocamento === undefined) return;
    const botoes = Array.from(
      lista.current?.querySelectorAll<HTMLButtonElement>("button[data-celula]") ?? [],
    );
    const atual = botoes.findIndex((botao) => botao === document.activeElement);
    const proxima = atual + deslocamento;
    if (atual === -1 || proxima < 0 || proxima >= botoes.length) return;
    evento.preventDefault();
    setAtiva(proxima);
    botoes[proxima]?.focus();
  }

  return (
    <ul
      ref={lista}
      aria-label={rotulo}
      onKeyDown={aoTeclar}
      onFocus={(evento) => {
        const botoes = Array.from(
          lista.current?.querySelectorAll<HTMLButtonElement>("button[data-celula]") ?? [],
        );
        const indice = botoes.findIndex((botao) => botao === (evento.target as Element));
        if (indice !== -1) setAtiva(indice);
      }}
      className="grid w-max grid-cols-6 gap-2"
    >
      {children}
    </ul>
  );
}

function CelulaDoInventario({
  lugar,
  item,
  rotuloDoVazio,
  iconeDoVazio,
  selecionado,
  destacar,
  podeSoltar,
  comparacao,
  aoAtivar,
  aoAtivarDuasVezes,
  aoComecarArrasto,
  aoTerminarArrasto,
  aoSoltar,
}: {
  lugar: Lugar;
  item: Celula;
  rotuloDoVazio: string;
  iconeDoVazio?: NomeDoIcone;
  selecionado: boolean;
  destacar: "nada" | "aceita" | "recusa";
  podeSoltar: boolean;
  comparacao: (item: ItemDemo) => ReactNode;
  aoAtivar: () => void;
  aoAtivarDuasVezes: () => void;
  aoComecarArrasto: () => void;
  aoTerminarArrasto: () => void;
  aoSoltar: () => void;
}) {
  const { t } = useTranslation();
  const [sobre, setSobre] = useState(false);
  const quantidade = item?.quantidade;
  const partes =
    item === null
      ? []
      : [
          quantidade === undefined
            ? item.nome
            : t("inventario.comQuantidade", { item: item.nome, quantidade }),
          t(`inventario.raridades.${item.raridade}`),
          ...(lugar.onde === "espaco" ? [rotuloDoVazio] : []),
          ...(selecionado ? [t("inventario.selecionado")] : []),
        ];
  // Junta as partes pelo arquivo de tradução: "Escudo, Comum, selecionado".
  const rotulo =
    item === null
      ? t("inventario.vazio", { lugar: rotuloDoVazio })
      : partes.reduce((anterior, parte) => t("inventario.lista", { anterior, parte }));

  const botao = (
    <button
      type="button"
      data-celula
      aria-label={rotulo}
      aria-pressed={item === null ? undefined : selecionado}
      draggable={item !== null}
      onClick={aoAtivar}
      onDoubleClick={aoAtivarDuasVezes}
      onDragStart={(evento: DragEvent<HTMLButtonElement>) => {
        evento.dataTransfer.effectAllowed = "move";
        evento.dataTransfer.setData("text/plain", item?.id ?? "");
        aoComecarArrasto();
      }}
      onDragEnd={aoTerminarArrasto}
      onDragOver={(evento) => {
        if (!podeSoltar) return;
        evento.preventDefault();
        evento.dataTransfer.dropEffect = "move";
        setSobre(true);
      }}
      onDragLeave={() => {
        setSobre(false);
      }}
      onDrop={(evento) => {
        evento.preventDefault();
        setSobre(false);
        aoSoltar();
      }}
      className={cn(
        "relative flex size-12 items-center @2xl:size-16 justify-center rounded-sm border-2 bg-pedra transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
        item === null
          ? "border-dashed border-ouro-escuro/60"
          : cn(bordaDaRaridade[item.raridade], fundoDaRaridade[item.raridade], "cursor-grab"),
        selecionado && "ring-2 ring-ouro-claro ring-offset-2 ring-offset-pedra",
        destacar === "aceita" && !selecionado && "border-cura-clara",
        destacar === "recusa" && !selecionado && "opacity-50",
        sobre && "bg-cura/25",
      )}
    >
      {item === null ? (
        iconeDoVazio !== undefined && (
          <Icone nome={iconeDoVazio} className="size-6 text-ouro-escuro/40 @2xl:size-8" />
        )
      ) : (
        <>
          <Icone
            nome={item.icone}
            className={cn("size-8 @2xl:size-10", textoDaRaridade[item.raridade])}
          />
          {quantidade !== undefined && (
            <span
              data-sem-traducao
              className="absolute right-0.5 bottom-0 text-xs font-semibold text-pergaminho [text-shadow:0_1px_2px_black]"
            >
              {quantidade}
            </span>
          )}
        </>
      )}
    </button>
  );

  if (item === null) return botao;
  return <Dica conteudo={<DicaDoItem item={item} comparacao={comparacao(item)} />}>{botao}</Dica>;
}

function DicaDoItem({ item, comparacao }: { item: ItemDemo; comparacao: ReactNode }) {
  const { t, i18n } = useTranslation();
  const kg = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 2 });
  return (
    <div className="flex min-w-52 flex-col gap-1">
      <p data-sem-traducao className={cn("font-semibold", textoDaRaridade[item.raridade])}>
        {item.nome}
      </p>
      <p className="text-xs text-pergaminho-suave">
        {t(`inventario.raridades.${item.raridade}`)}, {t(`inventario.tipos.${item.tipo}`)}
      </p>
      {item.dano !== undefined && <p>{t("inventario.dica.danoDoItem", { dano: item.dano })}</p>}
      {item.ca !== undefined && (
        <p>
          {item.tipo === "armadura"
            ? t("inventario.dica.caBase", { ca: item.ca })
            : t("inventario.dica.bonusDeCa", { ca: item.ca })}
        </p>
      )}
      {item.duasMaos === true && <p>{t("inventario.dica.duasMaos")}</p>}
      <p data-sem-traducao className="text-pergaminho-suave">
        {item.descricao}
      </p>
      <p className="text-xs text-pergaminho-suave">
        {t("inventario.dica.peso", { peso: kg.format(item.peso) })}
      </p>
      {comparacao}
    </div>
  );
}
