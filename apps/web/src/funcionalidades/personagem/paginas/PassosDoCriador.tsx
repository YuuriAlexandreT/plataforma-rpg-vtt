import { Link } from "@tanstack/react-router";
import {
  AreaDeTexto,
  Botao,
  CaixaDeMarcacao,
  CampoDeSelecao,
  CampoDeTexto,
  GrupoDeCartoes,
  Painel,
} from "@vtt/ui";
import { useTranslation } from "react-i18next";
import {
  atributos,
  beneficiosDoAntecedente,
  classes,
  equipamentoDaClasse,
  modificador,
  periciasDaClasse,
  sugestaoDeAtributos,
  useRascunho,
  valoresDosAtributos,
  type Atributo,
  type EscolhaDeEquipamento,
} from "../estado/criacao.ts";

/** "+2", "−1" ou "+0", com o sinal de menos tipográfico. */
export function formatarModificador(valor: number): string {
  const mod = modificador(valor);
  return mod < 0 ? `−${String(-mod)}` : `+${String(mod)}`;
}

/** Aviso para os passos que dependem da classe escolhida no passo 2. */
function PrecisaDaClasse({ campanhaId }: { campanhaId: string }) {
  const { t } = useTranslation();
  return (
    <Painel>
      <p className="mb-3">{t("criador.precisaDaClasse")}</p>
      <Link
        to="/campanhas/$id/novo-personagem"
        params={{ id: campanhaId }}
        search={{ passo: "classe" }}
        className="text-ouro-claro underline"
      >
        {t("criador.irParaClasse")}
      </Link>
    </Painel>
  );
}

export function PassoDeAtributos() {
  const { t } = useTranslation();
  const valores = useRascunho((estado) => estado.atributos);
  const classe = useRascunho((estado) => estado.classe);
  const escolher = useRascunho((estado) => estado.escolher);
  const usados = Object.values(valores);
  const nomeDaClasse = classes.find((item) => item.id === classe)?.nome;

  function atribuir(atributo: Atributo, texto: string) {
    const outros = Object.fromEntries(
      Object.entries(valores).filter(([chave]) => chave !== atributo),
    ) as Partial<Record<Atributo, number>>;
    escolher({ atributos: texto === "" ? outros : { ...outros, [atributo]: Number(texto) } });
  }

  return (
    <>
      <p className="text-pergaminho-suave">{t("criador.atributos.explicacao")}</p>
      <div className="flex flex-wrap gap-3">
        {classe !== undefined && nomeDaClasse !== undefined && (
          <Botao
            variante="secundario"
            tamanho="pequeno"
            onClick={() => {
              escolher({ atributos: { ...sugestaoDeAtributos[classe] } });
            }}
          >
            {t("criador.atributos.sugestao", { classe: nomeDaClasse })}
          </Botao>
        )}
        <Botao
          variante="fantasma"
          tamanho="pequeno"
          onClick={() => {
            escolher({ atributos: {} });
          }}
        >
          {t("criador.atributos.limpar")}
        </Botao>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {atributos.map(({ id, nome }) => {
          const valor = valores[id];
          return (
            // Nomes e valores dos atributos são dados de regra (virão do SRD).
            <li
              key={id}
              data-sem-traducao
              className="flex items-end gap-3 rounded-sm border border-ouro-escuro bg-couro p-3"
            >
              <CampoDeSelecao
                rotulo={nome}
                className="flex-1"
                value={valor === undefined ? "" : String(valor)}
                onChange={(evento) => {
                  atribuir(id, evento.target.value);
                }}
              >
                <option value="">{t("criador.atributos.semValor")}</option>
                {valoresDosAtributos
                  .filter((opcao) => opcao === valor || !usados.includes(opcao))
                  .map((opcao) => (
                    <option key={opcao} value={opcao}>
                      {opcao}
                    </option>
                  ))}
              </CampoDeSelecao>
              <p
                className="w-12 pb-2 text-center font-titulo text-xl text-ouro-claro"
                aria-label={
                  valor === undefined
                    ? undefined
                    : t("criador.atributos.modificador", { valor: formatarModificador(valor) })
                }
              >
                {valor === undefined ? "" : formatarModificador(valor)}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-pergaminho-suave">{t("criador.atributos.bonus")}</p>
    </>
  );
}

export function PassoDePericias({ campanhaId }: { campanhaId: string }) {
  const { t } = useTranslation();
  const classe = useRascunho((estado) => estado.classe);
  const antecedente = useRascunho((estado) => estado.antecedente);
  const escolhidas = useRascunho((estado) => estado.pericias);
  const escolher = useRascunho((estado) => estado.escolher);
  if (classe === undefined) return <PrecisaDaClasse campanhaId={campanhaId} />;

  const { quantidade, opcoes } = periciasDaClasse[classe];
  const doAntecedente =
    antecedente === undefined ? undefined : beneficiosDoAntecedente[antecedente];
  const jaTem = doAntecedente?.pericias ?? [];
  const cheio = escolhidas.length >= quantidade;

  return (
    <>
      {doAntecedente !== undefined && (
        <Painel titulo={t("criador.pericias.doAntecedente")} nivelDoTitulo={3}>
          <ul data-sem-traducao className="flex flex-col gap-1">
            {doAntecedente.pericias.map((pericia) => (
              <li key={pericia}>{pericia}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm">
            {t("criador.pericias.talento")}{" "}
            <span data-sem-traducao className="text-ouro-claro">
              {doAntecedente.talento}
            </span>
          </p>
        </Painel>
      )}
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 font-semibold">
          {t("criador.pericias.daClasse", { quantidade })}
        </legend>
        <p role="status" className="text-sm text-pergaminho-suave">
          {t("criador.pericias.contagem", { escolhidas: escolhidas.length, quantidade })}
        </p>
        <ul data-sem-traducao className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {opcoes.map((pericia) => {
            const herdada = jaTem.includes(pericia);
            const marcada = escolhidas.includes(pericia);
            return (
              <li key={pericia}>
                <CaixaDeMarcacao
                  rotulo={pericia}
                  marcada={herdada || marcada}
                  desativada={herdada || (cheio && !marcada)}
                  {...(herdada ? { observacao: t("criador.pericias.jaTem") } : {})}
                  aoMudar={(valor) => {
                    escolher({
                      pericias: valor
                        ? [...escolhidas, pericia]
                        : escolhidas.filter((item) => item !== pericia),
                    });
                  }}
                />
              </li>
            );
          })}
        </ul>
      </fieldset>
    </>
  );
}

export function PassoDeEquipamento({ campanhaId }: { campanhaId: string }) {
  const { t } = useTranslation();
  const classe = useRascunho((estado) => estado.classe);
  const valor = useRascunho((estado) => estado.equipamento);
  const escolher = useRascunho((estado) => estado.escolher);
  if (classe === undefined) return <PrecisaDaClasse campanhaId={campanhaId} />;

  const opcoes = equipamentoDaClasse[classe];
  return (
    <GrupoDeCartoes<EscolhaDeEquipamento>
      rotulo={t("criador.grupos.equipamento")}
      className="xl:grid-cols-2"
      opcoes={[
        {
          valor: "pacote",
          titulo: t("criador.equipamento.pacote"),
          resumo: opcoes.pacote,
          icone: "mochila",
        },
        { valor: "ouro", titulo: t("criador.equipamento.ouro"), resumo: opcoes.ouro, icone: "bau" },
      ]}
      valor={valor}
      aoMudar={(equipamento) => {
        escolher({ equipamento });
      }}
    />
  );
}

export function PassoDeHistoria({ erroNoNome }: { erroNoNome: boolean }) {
  const { t } = useTranslation();
  const { nome, aparencia, historia } = useRascunho();
  const escolher = useRascunho((estado) => estado.escolher);
  return (
    <div className="flex flex-col gap-4">
      <CampoDeTexto
        rotulo={t("criador.historia.nome")}
        value={nome}
        autoComplete="off"
        required
        erro={erroNoNome ? t("formularios.erros.nomeCurto") : undefined}
        onChange={(evento) => {
          escolher({ nome: evento.target.value });
        }}
      />
      <AreaDeTexto
        rotulo={t("criador.historia.aparencia")}
        ajuda={t("criador.historia.aparenciaAjuda")}
        value={aparencia}
        onChange={(evento) => {
          escolher({ aparencia: evento.target.value });
        }}
      />
      <AreaDeTexto
        rotulo={t("criador.historia.historia")}
        ajuda={t("criador.historia.historiaAjuda")}
        value={historia}
        rows={5}
        onChange={(evento) => {
          escolher({ historia: evento.target.value });
        }}
      />
    </div>
  );
}
