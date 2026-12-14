import { agruparIconesPorAutor, creditosDeFontes, Icone, Painel, type NomeDoIcone } from "@vtt/ui";

/*
 * Créditos e licenças. Gerada a partir dos dados dos ícones e das fontes,
 * então um ícone novo aparece aqui sem edição manual.
 * O texto de atribuição do SRD 5.2.1 entra quando o conteúdo de regras chegar (Etapa 9a).
 */

const enderecoDaLicenca = {
  "CC-BY-3.0": "https://creativecommons.org/licenses/by/3.0/",
  "CC0-1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
} as const;

const nomeDaLicenca = {
  "CC-BY-3.0": "CC BY 3.0",
  "CC0-1.0": "CC0 (domínio público)",
} as const;

/** O título da obra original, tirado do endereço: ".../lorc/crossed-swords.html" -> "crossed-swords". */
function tituloOriginal(origem: string): string {
  return origem.slice(origem.lastIndexOf("/") + 1).replace(/\.html$/, "");
}

export function Creditos() {
  const autores = agruparIconesPorAutor();
  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-8 p-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-titulo text-3xl font-bold tracking-wide text-ouro">
          Créditos e licenças
        </h1>
        <p className="text-pergaminho-suave">
          Recursos gratuitos usados na plataforma e as licenças de cada um.
        </p>
      </header>

      <Painel titulo="Ícones">
        <p className="mb-4">
          Ícones de{" "}
          <a className="text-ouro-claro underline" href="https://game-icons.net">
            game-icons.net
          </a>
          , adaptados pela plataforma (fundo removido e cores trocadas pelas do tema).
        </p>
        <ul className="flex flex-col gap-4">
          {autores.map((credito) => (
            <li key={`${credito.autor}-${credito.licenca}`} className="flex flex-col gap-2">
              <p>
                Ícones feitos por{" "}
                {credito.site === undefined ? (
                  <strong>{credito.autor}</strong>
                ) : (
                  <a className="font-semibold text-ouro-claro underline" href={credito.site}>
                    {credito.autor}
                  </a>
                )}
                , licença{" "}
                <a className="text-ouro-claro underline" href={enderecoDaLicenca[credito.licenca]}>
                  {nomeDaLicenca[credito.licenca]}
                </a>
                :
              </p>
              <ul className="flex flex-wrap gap-2" aria-label={`Ícones de ${credito.autor}`}>
                {credito.icones.map((icone) => (
                  <li key={icone.nome}>
                    <a
                      href={icone.origem}
                      className="flex items-center gap-1.5 rounded-sm border border-ouro-escuro/60 px-2 py-1 text-sm hover:border-ouro"
                    >
                      <Icone nome={icone.nome as NomeDoIcone} />
                      {tituloOriginal(icone.origem)}
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Painel>

      <Painel titulo="Fontes">
        <ul className="flex flex-col gap-3">
          {creditosDeFontes.map((fonte) => (
            <li key={fonte.nome}>
              <p>
                <strong>{fonte.nome}</strong> ({fonte.uso}), SIL Open Font License 1.1.
              </p>
              <details className="mt-1">
                <summary className="cursor-pointer text-sm text-ouro-claro">
                  Ler a licença de {fonte.nome}
                </summary>
                <pre className="mt-2 max-h-64 overflow-auto rounded-sm bg-pedra p-3 text-xs whitespace-pre-wrap text-pergaminho-suave">
                  {fonte.textoDaLicenca}
                </pre>
              </details>
            </li>
          ))}
        </ul>
      </Painel>

      <Painel titulo="Código">
        <p>
          A plataforma é software livre sob a licença GNU AGPL 3.0. As bibliotecas usadas e as
          licenças delas estão no inventário de dependências do repositório.
        </p>
      </Painel>
    </main>
  );
}
