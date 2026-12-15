import { Link } from "@tanstack/react-router";
import { Botao, CampoDeTexto } from "@vtt/ui";
import { useState, type SubmitEvent } from "react";
import { useTranslation } from "react-i18next";
import { TelaDeConta } from "../componentes/TelaDeConta.tsx";
import { recuperarSenhaDemo } from "../../nucleo/demo/contas.ts";
import {
  errosPorCampo,
  esquemaDeRecuperacao,
  lerFormulario,
  type ChaveDeErro,
} from "../formularios/esquemas.ts";

export function RecuperarSenha() {
  const { t } = useTranslation();
  const [erro, setErro] = useState<ChaveDeErro | undefined>(undefined);
  const [enviando, setEnviando] = useState(false);
  const [enviadoPara, setEnviadoPara] = useState<string | null>(null);

  async function enviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    const resultado = esquemaDeRecuperacao.safeParse(lerFormulario(evento.currentTarget));
    setErro(errosPorCampo(resultado)["email"]);
    if (!resultado.success) return;
    setEnviando(true);
    await recuperarSenhaDemo(resultado.data.email);
    setEnviando(false);
    setEnviadoPara(resultado.data.email);
  }

  return (
    <TelaDeConta titulo={t("recuperar.titulo")}>
      {enviadoPara === null ? (
        <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-4">
          <p>{t("recuperar.explicacao")}</p>
          <CampoDeTexto
            rotulo={t("formularios.email")}
            name="email"
            type="email"
            autoComplete="email"
            erro={erro === undefined ? undefined : t(`formularios.erros.${erro}`)}
          />
          <Botao type="submit" tamanho="grande" carregando={enviando}>
            {t("recuperar.enviar")}
          </Botao>
        </form>
      ) : (
        <div className="flex flex-col gap-4">
          <p role="status">{t("recuperar.enviado", { email: enviadoPara })}</p>
          <Botao comoFilho variante="secundario">
            <Link to="/entrar">{t("recuperar.voltarParaEntrar")}</Link>
          </Botao>
        </div>
      )}
    </TelaDeConta>
  );
}
