import { Link, useRouter } from "@tanstack/react-router";
import { Botao, CampoDeTexto, Icone, Janela } from "@vtt/ui";
import { useState, type SubmitEvent } from "react";
import { useTranslation } from "react-i18next";
import { Fundo } from "../../nucleo/componentes/Fundo.tsx";
import { dados } from "../../nucleo/dados/fonte.ts";
import {
  CODIGO_DE_CONVITE_DEMO,
  type CampanhaDemo,
  type ErroDeConvite,
} from "../../nucleo/demo/campanhas.ts";
import { useSessao } from "../../nucleo/demo/sessao.ts";

const fundoDaCor: Record<CampanhaDemo["cor"], string> = {
  vida: "from-vida/50",
  magia: "from-magia/50",
  cura: "from-cura/50",
  ouro: "from-ouro/40",
};

export function Campanhas({ campanhas }: { campanhas: readonly CampanhaDemo[] }) {
  const { t } = useTranslation();
  const conta = useSessao((estado) => estado.conta);
  const sairDaSessao = useSessao((estado) => estado.sair);
  const sair = () => {
    sairDaSessao();
    void dados().contas.sair();
  };

  return (
    <Fundo>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-titulo text-3xl font-bold tracking-wide text-ouro">
              {t("campanhas.titulo")}
            </h1>
            {conta !== null && (
              <p className="text-lg">{t("campanhas.boasVindas", { nome: conta.nome })}</p>
            )}
          </div>
          <div className="flex gap-3">
            <JanelaDeConvite />
            <Botao comoFilho variante="secundario">
              <Link to="/configuracoes">{t("campanhas.configuracoes")}</Link>
            </Botao>
            <Botao comoFilho variante="fantasma">
              <Link to="/" onClick={sair}>
                {t("campanhas.sair")}
              </Link>
            </Botao>
          </div>
        </header>
        <ul aria-label={t("campanhas.lista")} className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {campanhas.map((campanha) => (
            <li key={campanha.id}>
              <CartaoDeCampanha campanha={campanha} />
            </li>
          ))}
        </ul>
      </main>
    </Fundo>
  );
}

function CartaoDeCampanha({ campanha }: { campanha: CampanhaDemo }) {
  const { t, i18n } = useTranslation();
  const data =
    campanha.proximaSessao === null
      ? t("campanhas.semSessao")
      : t("campanhas.proximaSessao", {
          data: new Intl.DateTimeFormat(i18n.language, {
            weekday: "long",
            day: "numeric",
            month: "long",
            hour: "2-digit",
            minute: "2-digit",
          }).format(campanha.proximaSessao),
        });
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-ouro-escuro bg-couro shadow-[0_8px_24px_rgb(0_0_0/0.45)] transition-colors hover:border-ouro">
      <div
        aria-hidden="true"
        className={`flex h-28 items-center justify-center bg-gradient-to-br ${fundoDaCor[campanha.cor]} to-pedra`}
      >
        <Icone nome={campanha.icone} className="size-14 text-pergaminho/80" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h2 data-sem-traducao className="text-lg font-semibold text-ouro">
            {campanha.nome}
          </h2>
          <span
            className={`shrink-0 rounded-sm border px-2 py-0.5 text-xs font-semibold ${
              campanha.papel === "mestre"
                ? "border-ouro text-ouro-claro"
                : "border-ouro-escuro text-pergaminho-suave"
            }`}
          >
            {t(`campanhas.papel.${campanha.papel}`)}
          </span>
        </div>
        <p className="text-sm text-pergaminho-suave">
          {t("campanhas.jogadores", { count: campanha.jogadores })}
        </p>
        <p className="text-sm">{data}</p>
        <Botao comoFilho variante="secundario" className="mt-auto self-start">
          <Link
            to="/campanhas/$id"
            params={{ id: campanha.id }}
            aria-label={t("campanhas.abrir", { nome: campanha.nome })}
          >
            {t("campanhas.abrirCurto")}
          </Link>
        </Botao>
      </div>
    </article>
  );
}

function JanelaDeConvite() {
  const { t } = useTranslation();
  const roteador = useRouter();
  const [aberta, setAberta] = useState(false);
  const [erro, setErro] = useState<ErroDeConvite | "rede" | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  async function enviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    const codigo = new FormData(evento.currentTarget).get("codigo");
    setEnviando(true);
    let resultado: Awaited<ReturnType<ReturnType<typeof dados>["campanhas"]["entrarPorConvite"]>>;
    try {
      resultado = await dados().campanhas.entrarPorConvite(
        typeof codigo === "string" ? codigo : "",
      );
    } catch {
      setEnviando(false);
      setErro("rede");
      return;
    }
    setEnviando(false);
    if ("erro" in resultado) {
      setErro(resultado.erro);
      return;
    }
    setErro(null);
    setAberta(false);
    setAviso(t("campanhas.convite.sucesso", { nome: resultado.campanha.nome }));
    await roteador.invalidate();
  }

  return (
    <>
      <p role="status" className="sr-only">
        {aviso}
      </p>
      <Janela
        aberta={aberta}
        aoMudar={(valor) => {
          setAberta(valor);
          setErro(null);
        }}
        gatilho={<Botao>{t("campanhas.convite.botao")}</Botao>}
        titulo={t("campanhas.convite.titulo")}
        descricao={t("campanhas.convite.descricao")}
      >
        <form onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-4">
          {dados().tipo === "demo" && (
            <p className="text-sm text-pergaminho-suave">
              {t("campanhas.convite.dicaDemo", { codigo: CODIGO_DE_CONVITE_DEMO })}
            </p>
          )}
          <CampoDeTexto
            rotulo={t("campanhas.convite.campo")}
            name="codigo"
            autoComplete="off"
            erro={erro === null ? undefined : t(`campanhas.convite.erros.${erro}`)}
          />
          <Botao type="submit" carregando={enviando}>
            {t("campanhas.convite.enviar")}
          </Botao>
        </form>
      </Janela>
    </>
  );
}
