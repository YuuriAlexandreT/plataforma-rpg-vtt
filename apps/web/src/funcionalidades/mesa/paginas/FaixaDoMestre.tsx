import { Abas, AreaDeTexto, Botao, CaixaDeMarcacao, CampoDeTexto, cn, Icone } from "@vtt/ui";
import { useEffect, useState, type SyntheticEvent } from "react";
import { useTranslation } from "react-i18next";
import { ultimoAtaque, useMesa, type EntradaDoRegistro } from "../estado/mesa.ts";
import { usePainel } from "../../mestre/index.ts";

type AbaDaFaixa = "cena" | "nevoa" | "notas";

/**
 * Ctrl+Z desfaz a última ação do Mestre, menos quando o foco está num campo de
 * texto (lá o navegador desfaz o texto). Fica na mesa, e não na aba do Mestre,
 * para valer com qualquer aba do painel aberta.
 */
export function useAtalhoDeDesfazer(ativo: boolean) {
  useEffect(() => {
    if (!ativo) return;
    function aoTeclar(evento: globalThis.KeyboardEvent) {
      const alvo = evento.target as HTMLElement | null;
      const digitando = alvo?.closest("input, textarea") != null;
      if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === "z" && !digitando) {
        evento.preventDefault();
        useMesa.getState().desfazer();
      }
    }
    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.removeEventListener("keydown", aoTeclar);
    };
  }, [ativo]);
}

/**
 * Aba "Mestre" do painel lateral (seção 8 do plano): quem está na vez, Desfazer,
 * Sobrescrever resultado e, em abas, as criaturas da cena, a névoa e as notas secretas.
 */
export function FaixaDoMestre({ aoCentralizar }: { aoCentralizar: (id: string) => void }) {
  const { t } = useTranslation();
  const [aba, setAba] = useState<AbaDaFaixa>("cena");
  const daVez = useMesa((estado) =>
    estado.cena?.tokens.find((token) => token.id === estado.meuToken),
  );
  const podeDesfazer = useMesa((estado) => estado.historico.length > 0);
  const desfazer = useMesa((estado) => estado.desfazer);

  return (
    <section aria-label={t("mesa.mestre.faixa")} className="flex flex-col gap-3 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm">{t("mesa.mestre.daVez", { nome: daVez?.nome ?? "" })}</p>
        <Botao
          tamanho="pequeno"
          variante="secundario"
          disabled={!podeDesfazer}
          aria-keyshortcuts="Control+Z"
          onClick={() => {
            desfazer();
          }}
        >
          {t("mesa.mestre.desfazer")}
        </Botao>
      </div>
      <Sobrescrever />
      <Abas
        rotulo={t("mesa.mestre.abas")}
        valor={aba}
        aoMudar={setAba}
        abas={[
          {
            valor: "cena",
            rotulo: t("mesa.mestre.aba.cena"),
            conteudo: <ListaDaCena aoCentralizar={aoCentralizar} />,
          },
          { valor: "nevoa", rotulo: t("mesa.mestre.aba.nevoa"), conteudo: <Nevoa /> },
          { valor: "notas", rotulo: t("mesa.mestre.aba.notas"), conteudo: <Notas /> },
        ]}
      />
    </section>
  );
}

function Sobrescrever() {
  const { t } = useTranslation();
  const ataque = useMesa((estado) => ultimoAtaque(estado.registro));
  return (
    <section aria-labelledby="titulo-sobrescrever" className="flex flex-col gap-2">
      <h2 id="titulo-sobrescrever" className="font-semibold text-sm text-ouro">
        {t("mesa.mestre.sobrescrever.titulo")}
      </h2>
      {ataque === undefined ? (
        <p className="text-sm text-pergaminho-suave">{t("mesa.mestre.sobrescrever.nenhum")}</p>
      ) : (
        // A chave zera o campo quando chega um ataque novo.
        <FormularioDoDano key={ataque.id} ataque={ataque} />
      )}
    </section>
  );
}

function FormularioDoDano({ ataque }: { ataque: EntradaDoRegistro }) {
  const { t } = useTranslation();
  const sobrescrever = useMesa((estado) => estado.sobrescrever);
  const danoAtual = Number(ataque.params["dano"] ?? 0);
  const [dano, setDano] = useState(String(danoAtual));
  function aplicar(evento: SyntheticEvent) {
    evento.preventDefault();
    const valor = Number(dano);
    if (dano.trim() !== "" && Number.isFinite(valor)) sobrescrever(ataque.id, valor);
  }
  return (
    <form onSubmit={aplicar} className="flex flex-col gap-2">
      <p className="text-sm">
        {t("mesa.mestre.sobrescrever.ultimo", {
          atacante: ataque.params["atacante"],
          alvo: ataque.params["alvo"],
          dano: danoAtual,
        })}
      </p>
      <div className="flex items-end gap-2">
        <CampoDeTexto
          rotulo={t("mesa.mestre.sobrescrever.dano")}
          type="number"
          min={0}
          inputMode="numeric"
          className="w-24"
          value={dano}
          onChange={(evento) => {
            setDano(evento.target.value);
          }}
        />
        <Botao tamanho="pequeno" type="submit">
          {t("mesa.mestre.sobrescrever.aplicar")}
        </Botao>
      </div>
    </form>
  );
}

function ListaDaCena({ aoCentralizar }: { aoCentralizar: (id: string) => void }) {
  const { t } = useTranslation();
  // O grupo já está na coluna da esquerda; aqui ficam só as criaturas.
  const todos = useMesa((estado) => estado.cena?.tokens);
  const tokens = (todos ?? []).filter((token) => token.lado !== "grupo");
  const alternarOculto = useMesa((estado) => estado.alternarOculto);
  return (
    <ul aria-label={t("mesa.mestre.cena.lista")} className="flex flex-col gap-1 pt-2">
      {tokens.map((token) => (
        <li
          key={token.id}
          className={cn(
            "flex items-center gap-2 rounded-sm border border-ouro-escuro/60 bg-couro/60 px-2 py-1",
            token.vida <= 0 && "opacity-60",
          )}
        >
          <Icone
            nome={token.icone}
            className={cn(
              "size-6 shrink-0",
              token.lado === "grupo" ? "text-cura-clara" : "text-vida-clara",
            )}
          />
          <button
            type="button"
            onClick={() => {
              aoCentralizar(token.id);
            }}
            className="flex min-w-0 flex-1 flex-col text-left hover:text-ouro-claro focus-visible:outline-2 focus-visible:outline-ouro-claro"
          >
            <span className="truncate text-sm">
              <span className="sr-only">{t("mesa.mestre.cena.centralizar")}</span>{" "}
              <span data-sem-traducao>{token.nome}</span>
            </span>{" "}
            <span className="text-xs text-pergaminho-suave">
              {t("mesa.mestre.cena.vida", { vida: token.vida, vidaMaxima: token.vidaMaxima })}
              {token.oculto === true && (
                <>
                  {" "}
                  <span className="text-magia-clara">{t("mesa.mestre.cena.escondido")}</span>
                </>
              )}
            </span>
          </button>
          <button
            type="button"
            aria-pressed={token.oculto === true}
            aria-label={t(
              token.oculto === true ? "mesa.mestre.cena.mostrar" : "mesa.mestre.cena.esconder",
              { nome: token.nome },
            )}
            onClick={() => {
              alternarOculto(token.id);
            }}
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-sm border",
              "hover:border-ouro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
              token.oculto === true ? "border-magia bg-magia/30" : "border-ouro-escuro bg-pedra",
            )}
          >
            <Icone
              nome={token.oculto === true ? "furtividade" : "examinar"}
              className="size-5 text-ouro-claro"
            />
          </button>
        </li>
      ))}
    </ul>
  );
}

function Nevoa() {
  const { t } = useTranslation();
  const salasReveladas = useMesa((estado) => estado.salasReveladas);
  const alternarSala = useMesa((estado) => estado.alternarSala);
  return (
    <div className="flex flex-col gap-3 pt-2">
      <p className="text-sm text-pergaminho-suave">{t("mesa.mestre.nevoa.ajuda")}</p>
      {salasReveladas.map((revelada, indice) => (
        <CaixaDeMarcacao
          // A lista de salas da cena não muda; o índice identifica a sala.
          key={indice}
          rotulo={t("mesa.mestre.nevoa.revelada", {
            sala: t(`mesa.mestre.nevoa.salas.${String(indice)}` as "mesa.mestre.nevoa.salas.0"),
          })}
          marcada={revelada}
          aoMudar={() => {
            alternarSala(indice);
          }}
        />
      ))}
    </div>
  );
}

function Notas() {
  const { t } = useTranslation();
  const notas = usePainel((estado) => estado.notas);
  const escreverNotas = usePainel((estado) => estado.escreverNotas);
  return (
    <div className="pt-2">
      <AreaDeTexto
        rotulo={t("mesa.mestre.notas.rotulo")}
        ajuda={t("mesa.mestre.notas.ajuda")}
        rows={8}
        value={notas}
        onChange={(evento) => {
          escreverNotas(evento.target.value);
        }}
      />
    </div>
  );
}
