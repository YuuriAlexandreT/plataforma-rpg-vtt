import { Link, useNavigate } from "@tanstack/react-router";
import { Botao, CampoDeTexto } from "@vtt/ui";
import { useState, type SubmitEvent } from "react";
import { useTranslation } from "react-i18next";
import { AlertaDeErro } from "../../nucleo/componentes/AlertaDeErro.tsx";
import { TelaDeConta } from "../componentes/TelaDeConta.tsx";
import { SENHA_DEMO } from "../../nucleo/demo/contas.ts";
import { dados } from "../../nucleo/dados/fonte.ts";
import { FalhaDeConta } from "../../nucleo/dados/tipos.ts";
import { useSessao } from "../../nucleo/demo/sessao.ts";
import {
  errosPorCampo,
  esquemaDeEntrada,
  lerFormulario,
  type ChaveDeErro,
} from "../formularios/esquemas.ts";

export function Entrar() {
  const { t } = useTranslation();
  const navegar = useNavigate();
  const entrarNaSessao = useSessao((estado) => estado.entrar);
  const { tipo, contaDeTeste } = dados();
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
    const resultado = esquemaDeEntrada.safeParse(lerFormulario(evento.currentTarget));
    setErros(errosPorCampo(resultado));
    if (!resultado.success) return;
    await entrarCom(resultado.data.email, resultado.data.senha);
  }

  async function entrarCom(email: string, senha: string) {
    setEnviando(true);
    try {
      const conta = await dados().contas.entrar(email, senha);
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
    <TelaDeConta titulo={t("entrar.titulo")}>
      <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-4">
        {tipo === "demo" && (
          <p className="text-sm text-pergaminho-suave">
            {t("entrar.dicaDemo", { senha: SENHA_DEMO })}
          </p>
        )}
        <AlertaDeErro mensagem={erroGeral} />
        <CampoDeTexto
          rotulo={t("formularios.email")}
          name="email"
          type="email"
          autoComplete="email"
          erro={erroDe("email")}
        />
        <CampoDeTexto
          rotulo={t("formularios.senha")}
          name="senha"
          type="password"
          autoComplete="current-password"
          erro={erroDe("senha")}
        />
        <Botao type="submit" tamanho="grande" carregando={enviando}>
          {t("entrar.enviar")}
        </Botao>
        {/* Atalho do protótipo e dos dados de exemplo da API. */}
        {contaDeTeste !== undefined && (
          <Botao
            type="button"
            variante="secundario"
            disabled={enviando}
            onClick={() => void entrarCom(contaDeTeste.email, contaDeTeste.senha)}
          >
            {t("entrar.contaDeTeste")}
          </Botao>
        )}
        <div className="flex flex-col items-center gap-2 text-sm">
          <Link to="/recuperar-senha" className="text-ouro-claro underline">
            {t("entrar.esqueci")}
          </Link>
          <p>
            {t("entrar.semConta")}{" "}
            <Link to="/cadastro" className="text-ouro-claro underline">
              {t("entrar.criarConta")}
            </Link>
          </p>
        </div>
      </form>
    </TelaDeConta>
  );
}
