import { Link } from "@tanstack/react-router";
import { Botao, CampoDeTexto, Deslizante, GrupoDeOpcoes, Interruptor, Painel } from "@vtt/ui";
import { useState, type SubmitEvent } from "react";
import { useTranslation } from "react-i18next";
import { Fundo } from "../../nucleo/componentes/Fundo.tsx";
import {
  modosDosDados,
  tamanhosDoTexto,
  useConfiguracoes,
  type Configuracoes,
} from "../../nucleo/demo/configuracoes.ts";
import { dados } from "../../nucleo/dados/fonte.ts";
import { useSessao } from "../../nucleo/demo/sessao.ts";
import {
  errosPorCampo,
  esquemaDoNome,
  lerFormulario,
  type ChaveDeErro,
} from "../../conta/index.ts";

type ChaveDeVolume = "volumeGeral" | "volumeDaMusica" | "volumeDosEfeitos";
const volumes: readonly ChaveDeVolume[] = ["volumeGeral", "volumeDaMusica", "volumeDosEfeitos"];

export function Configuracoes() {
  const { t } = useTranslation();
  const configuracoes = useConfiguracoes();
  const alterar = (mudancas: Partial<Configuracoes>) => {
    configuracoes.alterar(mudancas);
  };
  const porcentagem = (valor: number) => t("configuracoes.porcentagem", { valor });

  return (
    <Fundo>
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-8">
        <Link
          to="/campanhas"
          className="self-start text-sm text-pergaminho-suave underline hover:text-ouro-claro"
        >
          {t("configuracoes.voltar")}
        </Link>
        <header className="flex flex-col gap-1">
          <h1 className="font-titulo text-3xl font-bold tracking-wide text-ouro">
            {t("configuracoes.titulo")}
          </h1>
          <p className="text-pergaminho-suave">{t("configuracoes.salvasNaHora")}</p>
        </header>

        <SecaoDaConta />

        <Painel titulo={t("configuracoes.interface.titulo")}>
          <div className="flex flex-col gap-6">
            <GrupoDeOpcoes
              rotulo={t("configuracoes.interface.tamanhoDoTexto")}
              opcoes={tamanhosDoTexto.map((valor) => ({
                valor,
                rotulo: t(`configuracoes.interface.tamanhos.${valor}`),
              }))}
              valor={configuracoes.tamanhoDoTexto}
              aoMudar={(tamanhoDoTexto) => {
                alterar({ tamanhoDoTexto });
              }}
            />
            <Interruptor
              rotulo={t("configuracoes.interface.altoContraste")}
              descricao={t("configuracoes.interface.altoContrasteAjuda")}
              ligado={configuracoes.altoContraste}
              aoMudar={(altoContraste) => {
                alterar({ altoContraste });
              }}
            />
            <Interruptor
              rotulo={t("configuracoes.interface.reduzirAnimacoes")}
              descricao={t("configuracoes.interface.reduzirAnimacoesAjuda")}
              ligado={configuracoes.reduzirAnimacoes}
              aoMudar={(reduzirAnimacoes) => {
                alterar({ reduzirAnimacoes });
              }}
            />
            <p className="text-sm text-pergaminho-suave">{t("configuracoes.interface.idioma")}</p>
          </div>
        </Painel>

        <Painel titulo={t("configuracoes.dados.titulo")}>
          <div className="flex flex-col gap-3">
            <GrupoDeOpcoes
              rotulo={t("configuracoes.dados.rolagens")}
              opcoes={modosDosDados.map((valor) => ({
                valor,
                rotulo: t(`configuracoes.dados.modos.${valor}`),
              }))}
              valor={configuracoes.dados}
              aoMudar={(dados) => {
                alterar({ dados });
              }}
            />
            <p className="text-sm text-pergaminho-suave">
              {t(`configuracoes.dados.ajuda.${configuracoes.dados}`)}
            </p>
          </div>
        </Painel>

        <Painel titulo={t("configuracoes.audio.titulo")}>
          <div className="flex flex-col gap-6">
            <p className="text-sm text-pergaminho-suave">{t("configuracoes.audio.aviso")}</p>
            {volumes.map((chave) => (
              <Deslizante
                key={chave}
                rotulo={t(`configuracoes.audio.${chave}`)}
                valor={configuracoes[chave]}
                aoMudar={(valor) => {
                  alterar({ [chave]: valor });
                }}
                passo={5}
                formatar={porcentagem}
              />
            ))}
          </div>
        </Painel>

        <Botao
          variante="fantasma"
          className="self-start"
          onClick={() => {
            configuracoes.restaurarPadrao();
          }}
        >
          {t("configuracoes.restaurar")}
        </Botao>
      </main>
    </Fundo>
  );
}

function SecaoDaConta() {
  const { t } = useTranslation();
  const conta = useSessao((estado) => estado.conta);
  const renomear = useSessao((estado) => estado.renomear);
  const [erro, setErro] = useState<ChaveDeErro | undefined>(undefined);
  const [aviso, setAviso] = useState<string | null>(null);

  async function salvar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    const resultado = esquemaDoNome.safeParse(lerFormulario(evento.currentTarget));
    setErro(errosPorCampo(resultado)["nome"]);
    setAviso(null);
    if (!resultado.success) return;
    try {
      const conta = await dados().contas.renomear(resultado.data.nome);
      renomear(conta.nome);
      setAviso(t("configuracoes.conta.salvo"));
    } catch {
      setAviso(t("formularios.erros.rede"));
    }
  }

  if (conta === null) return null;
  return (
    <Painel titulo={t("configuracoes.conta.titulo")}>
      <form onSubmit={(evento) => void salvar(evento)} noValidate className="flex flex-col gap-4">
        <CampoDeTexto
          rotulo={t("configuracoes.conta.nome")}
          ajuda={t("cadastro.nomeAjuda")}
          name="nome"
          defaultValue={conta.nome}
          autoComplete="nickname"
          erro={erro === undefined ? undefined : t(`formularios.erros.${erro}`)}
        />
        <p className="text-sm">
          {t("configuracoes.conta.email")}{" "}
          <span data-sem-traducao className="text-pergaminho-suave">
            {conta.email}
          </span>
        </p>
        <div className="flex items-center gap-4">
          <Botao type="submit" variante="secundario">
            {t("configuracoes.conta.salvar")}
          </Botao>
          <p role="status" className="text-sm text-cura-clara">
            {aviso}
          </p>
        </div>
      </form>
    </Painel>
  );
}
