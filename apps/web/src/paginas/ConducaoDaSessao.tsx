import { Link } from "@tanstack/react-router";
import { BarraDeVida, Botao, cn } from "@vtt/ui";
import { useTranslation } from "react-i18next";
import { estiloDoTipo, MarcaDoTipo } from "../componentes/TipoDeCartao.tsx";
import type { CampanhaDemo } from "../demo/campanhas.ts";
import {
  opcoesDoPalco,
  useConducao,
  type EntradaDoRegistro,
  type OpcaoDoPalco,
} from "../demo/conducao.ts";
import { personagensDaCripta } from "../demo/mestre.ts";
import { useRoteiro, type Cartao } from "../demo/roteiro.ts";

/** Tipos que o Mestre pode revelar aos jogadores durante a sessão. */
const revelaveis = new Set<Cartao["tipo"]>(["npc", "pista"]);

/**
 * Modo Sessão do espaço do Mestre (issue #7): onde o grupo está no roteiro,
 * para onde pode ir, o que os jogadores veem (Palco) e o registro da noite.
 */
export function ConducaoDaSessao({ campanha }: { campanha: CampanhaDemo }) {
  const { t } = useTranslation();
  const cartoes = useRoteiro((estado) => estado.cartoes);
  const ligacoes = useRoteiro((estado) => estado.ligacoes);
  const idAtual = useConducao((estado) => estado.atual);
  const anteriores = useConducao((estado) => estado.anteriores);
  const revelados = useConducao((estado) => estado.revelados);
  const irPara = useConducao((estado) => estado.irPara);
  const voltar = useConducao((estado) => estado.voltar);
  const revelar = useConducao((estado) => estado.revelar);
  const anotarLeitura = useConducao((estado) => estado.anotarLeitura);

  const porId = new Map(cartoes.map((cartao) => [cartao.id, cartao]));
  // Se o cartão atual foi excluído na preparação, a sessão segue pelo primeiro do roteiro.
  const atual = porId.get(idAtual) ?? cartoes[0];
  const idAnterior = anteriores.at(-1);
  const anterior = idAnterior === undefined ? undefined : porId.get(idAnterior);
  const proximos =
    atual === undefined
      ? []
      : ligacoes
          .filter((ligacao) => ligacao.de === atual.id)
          .map((ligacao) => porId.get(ligacao.para))
          .filter((cartao) => cartao !== undefined);

  return (
    <div className="flex min-w-0 flex-1">
      <main className="flex min-w-0 flex-1 flex-col gap-6 overflow-y-auto p-6">
        <h1 className="font-titulo text-3xl font-bold tracking-wide text-ouro">
          {t("mestre.sessao.agora")}
        </h1>

        {atual === undefined ? (
          <p className="text-pergaminho-suave">{t("mestre.sessao.roteiroVazio")}</p>
        ) : (
          <>
            <section
              aria-labelledby="cartao-atual"
              className={cn(
                "flex max-w-3xl flex-col gap-3 rounded-sm border-2 bg-couro p-5",
                estiloDoTipo[atual.tipo].borda,
              )}
            >
              <span
                className={cn("flex items-center gap-1.5 text-sm", estiloDoTipo[atual.tipo].texto)}
              >
                <MarcaDoTipo tipo={atual.tipo} />
                {t(`mestre.tipos.${atual.tipo}`)}
              </span>
              <h2
                id="cartao-atual"
                data-sem-traducao
                className="font-titulo text-2xl font-bold text-ouro-claro"
              >
                {atual.titulo}
              </h2>
              {atual.lerEmVozAlta === "" ? (
                <p className="text-sm text-pergaminho-suave">{t("mestre.sessao.semTexto")}</p>
              ) : (
                <p data-sem-traducao className="font-narrativa text-lg leading-relaxed">
                  {atual.lerEmVozAlta}
                </p>
              )}
              {atual.notas !== "" && (
                <p className="rounded-sm border border-ouro-escuro bg-pedra px-3 py-2 text-sm">
                  <span className="font-semibold text-ouro-claro">
                    {t("mestre.sessao.soParaVoce")}
                  </span>{" "}
                  <span data-sem-traducao>{atual.notas}</span>
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {atual.lerEmVozAlta !== "" && (
                  <Botao
                    tamanho="pequeno"
                    variante="secundario"
                    onClick={() => {
                      anotarLeitura(atual.titulo);
                    }}
                  >
                    {t("mestre.sessao.anotarLeitura")}
                  </Botao>
                )}
                {(atual.tipo === "cena" || atual.tipo === "encontro") && (
                  <Botao tamanho="pequeno" variante="secundario" comoFilho>
                    <Link to="/campanhas/$id/mesa" params={{ id: campanha.id }}>
                      {t("mestre.abrirMesa")}
                    </Link>
                  </Botao>
                )}
                {anterior !== undefined && (
                  <Botao
                    tamanho="pequeno"
                    variante="fantasma"
                    onClick={() => {
                      voltar(anterior.titulo);
                    }}
                  >
                    {t("mestre.sessao.voltarPara", { titulo: anterior.titulo })}
                  </Botao>
                )}
              </div>
            </section>

            <section aria-labelledby="proximos" className="flex max-w-3xl flex-col gap-3">
              <h2 id="proximos" className="text-lg font-semibold text-pergaminho">
                {t("mestre.sessao.proximos")}
              </h2>
              {proximos.length === 0 ? (
                <p className="text-sm text-pergaminho-suave">{t("mestre.sessao.fimDoCaminho")}</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {proximos.map((cartao) => {
                    const revelado = revelados.includes(cartao.id);
                    return (
                      <li
                        key={cartao.id}
                        className={cn(
                          "flex flex-wrap items-center gap-x-4 gap-y-2 rounded-sm border bg-couro px-4 py-3",
                          estiloDoTipo[cartao.tipo].borda,
                        )}
                      >
                        <div className="flex min-w-0 flex-1 flex-col">
                          <span
                            className={cn(
                              "flex items-center gap-1.5 text-xs",
                              estiloDoTipo[cartao.tipo].texto,
                            )}
                          >
                            <MarcaDoTipo tipo={cartao.tipo} />
                            {t(`mestre.tipos.${cartao.tipo}`)}
                          </span>
                          <span data-sem-traducao className="font-semibold">
                            {cartao.titulo}
                          </span>
                          {cartao.resumo !== "" && (
                            <span data-sem-traducao className="text-sm text-pergaminho-suave">
                              {cartao.resumo}
                            </span>
                          )}
                        </div>
                        {revelaveis.has(cartao.tipo) &&
                          (revelado ? (
                            <span className="text-sm text-cura-clara">
                              {t("mestre.sessao.revelado")}
                            </span>
                          ) : (
                            <Botao
                              tamanho="pequeno"
                              variante="secundario"
                              aria-label={t("mestre.sessao.revelarRotulo", {
                                titulo: cartao.titulo,
                              })}
                              onClick={() => {
                                revelar(cartao.id, cartao.titulo);
                              }}
                            >
                              {t("mestre.sessao.revelar")}
                            </Botao>
                          ))}
                        <Botao
                          tamanho="pequeno"
                          aria-label={t("mestre.sessao.seguirRotulo", { titulo: cartao.titulo })}
                          onClick={() => {
                            irPara(cartao.id, cartao.titulo);
                          }}
                        >
                          {t("mestre.sessao.seguir")}
                        </Botao>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </>
        )}
      </main>

      <aside
        aria-label={t("mestre.sessao.lateral")}
        className="flex w-80 shrink-0 flex-col gap-6 overflow-y-auto border-l border-ouro-escuro bg-couro p-5"
      >
        <Palco />
        <section aria-labelledby="grupo-da-sessao" className="flex flex-col gap-3">
          <h2 id="grupo-da-sessao" className="text-lg font-semibold">
            {t("mestre.sessao.grupo")}
          </h2>
          <ul className="flex flex-col gap-3">
            {personagensDaCripta.map((personagem) => (
              <li key={personagem.id} className="flex flex-col gap-1">
                <span data-sem-traducao className="text-sm font-semibold">
                  {personagem.nome}
                </span>
                <BarraDeVida
                  atual={personagem.vidaAtual}
                  maximo={personagem.vidaMaxima}
                  rotulo={t("selecao.vida", { nome: personagem.nome })}
                  tamanho="pequeno"
                />
              </li>
            ))}
          </ul>
        </section>
        <Registro />
      </aside>
    </div>
  );
}

function Palco() {
  const { t } = useTranslation();
  const palco = useConducao((estado) => estado.palco);
  const mudarPalco = useConducao((estado) => estado.mudarPalco);
  return (
    <section aria-labelledby="palco" className="flex flex-col gap-3">
      <div>
        <h2 id="palco" className="text-lg font-semibold">
          {t("mestre.ferramentas.palco.nome")}
        </h2>
        <p className="text-sm text-pergaminho-suave">{t("mestre.sessao.palco.explicacao")}</p>
      </div>
      <div
        role="group"
        aria-label={t("mestre.sessao.palco.rotulo")}
        className="grid grid-cols-3 gap-1"
      >
        {opcoesDoPalco.map((opcao: OpcaoDoPalco) => (
          <button
            key={opcao}
            type="button"
            aria-pressed={palco === opcao}
            onClick={() => {
              mudarPalco(opcao);
            }}
            className={cn(
              "rounded-sm border px-2 py-2 text-sm font-semibold",
              palco === opcao
                ? "border-ouro-claro bg-ouro text-pedra"
                : "border-ouro-escuro text-pergaminho hover:bg-couro-claro",
            )}
          >
            {t(`mestre.sessao.palco.opcoes.${opcao}`)}
          </button>
        ))}
      </div>
      <p className="text-sm">{t(`mestre.sessao.palco.descricoes.${palco}`)}</p>
      <p className="text-xs text-pergaminho-suave">{t("mestre.sessao.palco.prototipo")}</p>
    </section>
  );
}

function Registro() {
  const { t } = useTranslation();
  const registro = useConducao((estado) => estado.registro);
  const texto = (item: EntradaDoRegistro) =>
    item.tipo === "palco"
      ? t("mestre.sessao.registro.palco", {
          opcao: t(`mestre.sessao.palco.opcoes.${item.palco}`),
        })
      : t(`mestre.sessao.registro.${item.tipo}`, { titulo: item.titulo });
  return (
    <section aria-labelledby="registro-da-sessao" className="flex flex-col gap-3">
      <h2 id="registro-da-sessao" className="text-lg font-semibold">
        {t("mestre.sessao.registro.titulo")}
      </h2>
      <div aria-live="polite">
        {registro.length === 0 ? (
          <p className="text-sm text-pergaminho-suave">{t("mestre.sessao.registro.vazio")}</p>
        ) : (
          <ol className="flex flex-col gap-2 text-sm">
            {registro.toReversed().map((item) => (
              <li key={item.id} className="border-l-2 border-ouro-escuro pl-3">
                {texto(item)}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
