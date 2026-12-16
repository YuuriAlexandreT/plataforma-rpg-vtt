# Guia para o Claude neste repositório

Plataforma de RPG digital (VTT) compatível com a 5ª edição (SRD 5.2.1). Monorepo pnpm + Turborepo em TypeScript. Leia também o `CLAUDE.md` do módulo em que for trabalhar.

## Idioma

Tudo em português do Brasil: nomes no código, textos, commits, PRs e documentação. Use "Raça", não "Espécie".

## Módulos e fronteiras

O projeto tem 9 módulos (M1 `protocol`, M2 `rules-5e`, M3 `content-srd`, M4 `ui`, M5 `renderer`, M6 `db`, M7 `api`, M8 `game-server`, M9 `web`). Cada um tem uma interface pública única (`src/index.ts` ou os caminhos do `exports`) e um README com o contrato.

- Quem pode depender de quem está em `tools/fronteiras/fronteiras.json`. O lint recusa imports fora da tabela, e um teste confere os `package.json`. Não contorne: se precisar de uma dependência nova, proponha a mudança da tabela num PR próprio e registre a decisão.
- Todo dado que atravessa módulos tem tipo no `protocol`. Um campo novo entra primeiro num PR pequeno só no `protocol`.
- Regras de jogo só no `rules-5e`, como funções puras (sem relógio, rede, banco ou React; o sorteio de dados é injetado).
- No web, uma funcionalidade usa outra só pelo `index.ts` dela (veja `apps/web/README.md`).

## Fluxo de trabalho

- Cada módulo evolui numa branch `modulo/<nome>`, em versões com escopo fechado. Tarefas saem dela em branches próprias e voltam por PR, revisado por outra pessoa que trabalha no projeto. A integração de uma versão inteira na `main` é revisada pelo Yuri.
- PRs pequenos (até 1 hora de revisão), seguindo o modelo `.github/pull_request_template.md`. O CI de um PR de tarefa roda tipos, testes e interface só nos módulos afetados (`turbo --affected`); na `main` e no PR de integração `modulo/<nome>` → `main`, roda tudo.
- Cada versão de módulo tem uma issue "Validação do módulo" com os critérios de aceite. O PR de integração só abre com todos marcados. Cada PR recebe sozinho os rótulos `módulo: <nome>` das pastas que muda.
- Antes de abrir o PR: `pnpm check` (formatação, lint, tipos, testes com cobertura e licenças). Cobertura mínima: 90% no `rules-5e`, 70% no resto.
- Capturas de tela de referência só se gravam na imagem do CI: `ATUALIZAR_CAPTURAS=1 docker compose run --rm interface`. A regravação só acontece se a diferença passar de 0,2% dos pixels; para mudanças pequenas, apague o PNG antes.
- Decisões de produto ou arquitetura: um arquivo novo em `docs/decisoes/` (veja o README da pasta).
- Dependências novas: licença verificada e registrada em `docs/dependencias.md`; GPL/AGPL de terceiros não entra sem análise.

## Interface

- Siga `docs/regras-de-interface.md`. Nada de padrões visuais de "interface de IA": gradientes roxos genéricos, cartões iguais com a mesma sombra, emojis decorativos, rótulos em caixa alta sobre tudo, "A · B · C", texto de marketing. O projeto Playwright `padroes` (detector Impeccable) falha se achar um deles.
- Cinzel só em títulos grandes (`text-xl` ou maior); rótulos, abas, botões e nomes pequenos em Inter seminegrito, sem tracking nem caixa alta.
- Nenhum texto visível no código: tudo vem do `textos.pt-BR.json` da funcionalidade. Dados que não são interface ficam num elemento com `data-sem-traducao`. O teste de textos acusa o resto.
- O `aria-label` começa com o texto visível, e spans lado a lado num flex precisam de `{" "}` entre eles (regra label-content-name-mismatch do axe).

## Armadilhas conhecidas

- TanStack Router com rotas em código: dentro de `rotas.tsx`, use `rota.useLoaderData({ select: (d: Tipo) => d })` para não cair em `any`. Busca opcional num link pede `SearchSchemaInput` no validador.
- No `Trans` do react-i18next, não use `<link>` como tag (é um elemento vazio no HTML).
- O teste de fps (projeto `desempenho`) roda sempre sozinho, com `--workers 1`.
- Os motores PixiJS não rodam no jsdom: os testes usam os motores falsos de `@vtt/renderer/teste`.
