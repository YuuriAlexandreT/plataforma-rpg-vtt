import { Link, useNavigate } from "@tanstack/react-router";
import { Botao, CampoDeTexto } from "@vtt/ui";
import { useState, type SubmitEvent } from "react";
import { useTranslation } from "react-i18next";
import { AlertaDeErro } from "../../nucleo/componentes/AlertaDeErro.tsx";
import { TelaDeConta } from "../componentes/TelaDeConta.tsx";
import { EMAIL_JA_CADASTRADO } from "../../nucleo/demo/contas.ts";
import { dados } from "../../nucleo/dados/fonte.ts";
import { FalhaDeConta } from "../../nucleo/dados/tipos.ts";
import { useSessao } from "../../nucleo/demo/sessao.ts";
import {
  errosPorCampo,
  esquemaDeCadastro,
  lerFormulario,
  type ChaveDeErro,
} from "../formularios/esquemas.ts";

export function Cadastro() {
  const { t } = useTranslation();
  const navegar = useNavigate();
  const entrarNaSessao = useSessao((estado) => estado.entrar);
  const [erros, setErros] = useState<Partial<Record<string, ChaveDeErro>>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const erroDe = (campo: string) => {
    const chave = erros[campo];
    return chave === undefined ? undefined : t(`formularios.erros.${chave}`);
  };

  async function enviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErroGeral(null);
    const resultado = esquemaDeCadastro.safeParse(lerFormulario(evento.currentTarget));
    setErros(errosPorCampo(resultado));
    if (!resultado.success) return;
    setEnviando(true);
    try {
      const conta = await dados().contas.cadastrar(
        resultado.data.nome,
        resultado.data.email,
        resultado.data.senha,
      );
      entrarNaSessao(conta);
      await navegar({ to: "/campanhas" });
    } catch (falha) {
      setErroGeral(
        t(
          falha instanceof FalhaDeConta
            ? `formularios.erros.${falha.codigo}`
            : "formularios.erros.rede",
        ),
      );
      setEnviando(false);
    }
  }

  return (
    <TelaDeConta titulo={t("cadastro.titulo")}>
      <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-4">
        {dados().tipo === "demo" && (
          <p className="text-sm text-pergaminho-suave">
            {t("cadastro.dicaDemo", { email: EMAIL_JA_CADASTRADO })}
          </p>
        )}
        <AlertaDeErro mensagem={erroGeral} />
        <CampoDeTexto
          rotulo={t("cadastro.nome")}
          ajuda={t("cadastro.nomeAjuda")}
          name="nome"
          autoComplete="nickname"
          erro={erroDe("nome")}
        />
        <CampoDeTexto
          rotulo={t("formularios.email")}
          name="email"
          type="email"
          autoComplete="email"
          erro={erroDe("email")}
        />
        <CampoDeTexto
          rotulo={t("formularios.senha")}
          ajuda={t("cadastro.senhaAjuda")}
          name="senha"
          type="password"
          autoComplete="new-password"
          erro={erroDe("senha")}
        />
        <CampoDeTexto
          rotulo={t("cadastro.confirmarSenha")}
          name="confirmacao"
          type="password"
          autoComplete="new-password"
          erro={erroDe("confirmacao")}
        />
        <Botao type="submit" tamanho="grande" carregando={enviando}>
          {t("cadastro.enviar")}
        </Botao>
        <p className="text-center text-sm">
          {t("cadastro.jaTemConta")}{" "}
          <Link to="/entrar" className="text-ouro-claro underline">
            {t("cadastro.entrar")}
          </Link>
        </p>
      </form>
    </TelaDeConta>
  );
}
