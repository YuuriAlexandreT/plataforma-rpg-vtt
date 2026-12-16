import { Link } from "@tanstack/react-router";
import { Botao, CampoDeTexto } from "@vtt/ui";
import { useState, type SubmitEvent } from "react";
import { useTranslation } from "react-i18next";
import { AlertaDeErro } from "../../nucleo/componentes/AlertaDeErro.tsx";
import { dados } from "../../nucleo/dados/fonte.ts";
import { FalhaDeConta } from "../../nucleo/dados/tipos.ts";
import { TelaDeConta } from "../componentes/TelaDeConta.tsx";
import {
  errosPorCampo,
  esquemaDeNovaSenha,
  lerFormulario,
  type ChaveDeErro,
} from "../formularios/esquemas.ts";

/** Aberta pelo link do e-mail de recuperação, que traz o código em ?token=. */
export function NovaSenha({ token }: { token: string }) {
  const { t } = useTranslation();
  const [erros, setErros] = useState<Partial<Record<string, ChaveDeErro>>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [pronta, setPronta] = useState(false);
  const erroDe = (campo: string) => {
    const chave = erros[campo];
    return chave === undefined ? undefined : t(`formularios.erros.${chave}`);
  };

  async function enviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErroGeral(null);
    const resultado = esquemaDeNovaSenha.safeParse(lerFormulario(evento.currentTarget));
    setErros(errosPorCampo(resultado));
    if (!resultado.success) return;
    setEnviando(true);
    try {
      await dados().contas.definirNovaSenha(token, resultado.data.senha);
      setPronta(true);
    } catch (falha) {
      setErroGeral(
        t(
          falha instanceof FalhaDeConta
            ? `formularios.erros.${falha.codigo}`
            : "formularios.erros.rede",
        ),
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <TelaDeConta titulo={t("novaSenha.titulo")}>
      {pronta ? (
        <div className="flex flex-col gap-4">
          <p role="status">{t("novaSenha.pronta")}</p>
          <Botao comoFilho>
            <Link to="/entrar">{t("novaSenha.irParaEntrar")}</Link>
          </Botao>
        </div>
      ) : token === "" ? (
        <div className="flex flex-col gap-4">
          <AlertaDeErro mensagem={t("formularios.erros.tokenInvalido")} />
          <Botao comoFilho variante="secundario">
            <Link to="/recuperar-senha">{t("novaSenha.pedirOutroLink")}</Link>
          </Botao>
        </div>
      ) : (
        <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-4">
          <AlertaDeErro mensagem={erroGeral} />
          <CampoDeTexto
            rotulo={t("novaSenha.senha")}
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
            {t("novaSenha.enviar")}
          </Botao>
        </form>
      )}
    </TelaDeConta>
  );
}
