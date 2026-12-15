import { Link } from "@tanstack/react-router";
import { agruparIconesPorAutor, creditosDeFontes, Icone, Painel, type NomeDoIcone } from "@vtt/ui";
import { Trans, useTranslation } from "react-i18next";

/*
 * Créditos e licenças. Gerada a partir dos dados dos ícones e das fontes,
 * então um ícone novo aparece aqui sem edição manual.
 * O texto de atribuição do SRD 5.2.1 entra quando o conteúdo de regras chegar (Etapa 9a).
 */

const enderecoDaLicenca = {
  "CC-BY-3.0": "https://creativecommons.org/licenses/by/3.0/",
  "CC0-1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
} as const;

/** O título da obra original, tirado do endereço: ".../lorc/crossed-swords.html" -> "crossed-swords". */
function tituloOriginal(origem: string): string {
  return origem.slice(origem.lastIndexOf("/") + 1).replace(/\.html$/, "");
}

const classeDoLink = "text-ouro-claro underline";

/*
 * Nomes de autores, títulos originais e textos de licença são dados, não textos
 * da interface: ficam marcados com data-sem-traducao para o teste de i18n.
 */
export function Creditos() {
  const { t } = useTranslation();
  const autores = agruparIconesPorAutor();
  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-8 p-8 [&_p]:max-w-[58ch]">
      <Link
        to="/"
        className="self-start text-sm text-pergaminho-suave underline hover:text-ouro-claro"
      >
        {t("app.voltar")}
      </Link>
      <header className="flex flex-col gap-2">
        <h1 className="font-titulo text-3xl font-bold tracking-wide text-ouro">
          {t("creditos.titulo")}
        </h1>
        <p className="text-pergaminho-suave">{t("creditos.subtitulo")}</p>
      </header>

      <Painel titulo={t("creditos.icones.titulo")}>
        <p className="mb-4">
          <Trans
            i18nKey="creditos.icones.introducao"
            components={{
              site: <a className={classeDoLink} href="https://game-icons.net" />,
            }}
          />
        </p>
        <ul className="flex flex-col gap-4">
          {autores.map((credito) => (
            <li key={`${credito.autor}-${credito.licenca}`} className="flex flex-col gap-2">
              <p>
                <Trans
                  i18nKey="creditos.icones.autor"
                  values={{
                    autor: credito.autor,
                    licenca: t(`creditos.icones.licencas.${credito.licenca}`),
                  }}
                  components={{
                    autor:
                      credito.site === undefined ? (
                        <strong data-sem-traducao />
                      ) : (
                        <a
                          data-sem-traducao
                          className="font-semibold text-ouro-claro underline"
                          href={credito.site}
                        />
                      ),
                    licenca: (
                      <a className={classeDoLink} href={enderecoDaLicenca[credito.licenca]} />
                    ),
                  }}
                />
              </p>
              <ul
                className="flex flex-wrap gap-2"
                aria-label={t("creditos.icones.listaDoAutor", { autor: credito.autor })}
              >
                {credito.icones.map((icone) => (
                  <li key={icone.nome}>
                    <a
                      href={icone.origem}
                      className="flex items-center gap-1.5 rounded-sm border border-ouro-escuro/60 px-2 py-1 text-sm hover:border-ouro"
                    >
                      <Icone nome={icone.nome as NomeDoIcone} />
                      <span data-sem-traducao>{tituloOriginal(icone.origem)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Painel>

      <Painel titulo={t("creditos.fontes.titulo")}>
        <ul className="flex flex-col gap-3">
          {creditosDeFontes.map((fonte) => (
            <li key={fonte.nome}>
              <p>
                <Trans
                  i18nKey="creditos.fontes.fonte"
                  values={{ nome: fonte.nome, uso: t(`creditos.fontes.usos.${fonte.nome}`) }}
                  components={{ nome: <strong data-sem-traducao /> }}
                />
              </p>
              <details className="mt-1">
                <summary className="cursor-pointer text-sm text-ouro-claro">
                  {t("creditos.fontes.lerLicenca", { nome: fonte.nome })}
                </summary>
                <pre
                  data-sem-traducao
                  className="mt-2 max-h-64 overflow-auto rounded-sm bg-pedra p-3 text-xs whitespace-pre-wrap text-pergaminho-suave"
                >
                  {fonte.textoDaLicenca}
                </pre>
              </details>
            </li>
          ))}
        </ul>
      </Painel>

      <Painel titulo={t("creditos.srd.titulo")}>
        <p className="mb-3">{t("creditos.srd.texto")}</p>
        {/* Texto de atribuição exigido pela licença, mantido em inglês como no original. */}
        <p data-sem-traducao lang="en" className="text-sm text-pergaminho-suave">
          This work includes material from the System Reference Document 5.2.1 (&quot;SRD
          5.2.1&quot;) by Wizards of the Coast LLC, available at{" "}
          <a className={classeDoLink} href="https://www.dndbeyond.com/srd">
            https://www.dndbeyond.com/srd
          </a>
          . The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International
          License, available at{" "}
          <a className={classeDoLink} href="https://creativecommons.org/licenses/by/4.0/legalcode">
            https://creativecommons.org/licenses/by/4.0/legalcode
          </a>
          .
        </p>
      </Painel>

      <Painel titulo={t("creditos.codigo.titulo")}>
        <p>{t("creditos.codigo.texto")}</p>
      </Painel>
    </main>
  );
}
