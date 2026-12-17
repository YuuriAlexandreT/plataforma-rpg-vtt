# Inventário de dependências e recursos externos

Conferido em 14/12/2026 na API do GitHub (licença, último push, arquivamento) e no registro npm (versão e licença).
Os estados possíveis são: **Adotar** (entra no MVP), **Avaliar** (precisa de prova de conceito), **Depois** (etapa futura), **Referência** (só para estudo) e **Não usar**.

## Bibliotecas de código

| Nome | Repositório | Finalidade | Licença | Versão / última atividade | Decisão | Riscos | Atribuição |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PixiJS | pixijs/pixijs | Renderização 2D WebGL/WebGPU da mesa | MIT | 8.23.0 / 13/12/2026 | Adotado | Baixo | Aviso MIT |
| pixi-viewport | pixijs-userland/pixi-viewport | Câmera, zoom, pinça | MIT | 7.1.0 / 01/12/2026 | Adotado | Comunidade pequena | Aviso MIT |
| pixi-filters | pixijs/filters | Efeitos visuais | MIT | 6.1.5 / 09/12/2026 | Adotar | Baixo | Aviso MIT |
| @pixi/sound | pixijs/sound | Áudio | MIT | 6.2.0 / 11/12/2026 | Depois (Etapa 12) | Baixo | Aviso MIT |
| React | facebook/react | Interface | MIT | 19.3.1 | Adotado | Baixo | Aviso MIT |
| Vite | vitejs/vite | Build | MIT | 8.4.3 / 14/12/2026 | Adotado (com @vitejs/plugin-react 6.3.1, MIT) | Baixo | — |
| TanStack Router | TanStack/router | Rotas | MIT | 1.171.0 / 14/12/2026 | Adotado (rotas em código, sem o plugin de geração de arquivos) | Baixo | Aviso MIT |
| Zustand | pmndrs/zustand | Estado do cliente | MIT | 5.1.0 / 07/12/2026 | Adotado | Baixo | Aviso MIT |
| Tailwind CSS | tailwindlabs/tailwindcss | Estilos | MIT | 4.3.5 / 09/12/2026 | Adotado (com @tailwindcss/vite) | Baixo | — |
| Radix Primitives | radix-ui/primitives | Menus, diálogos e tooltips acessíveis | MIT | pacote `radix-ui` 1.8.4 / 13/12/2026 | Adotado | Baixo | Aviso MIT |
| shadcn/ui | shadcn-ui/ui | Componentes copiados para o projeto | MIT | 10/12/2026 | Adotar | Precisa de retematização | Aviso MIT |
| class-variance-authority | joe-bell/cva | Variantes de estilo dos componentes (padrão do shadcn/ui) | Apache-2.0 | 0.7.1 / 14/12/2026 | Adotado | Ainda 0.x, mas estável há anos | Aviso Apache |
| clsx | lukeed/clsx | Junta classes CSS | MIT | 2.1.1 / 03/12/2026 | Adotado | Baixo | Aviso MIT |
| tailwind-merge | dcastil/tailwind-merge | Resolve conflitos entre classes do Tailwind | MIT | 3.7.3 / 08/12/2026 | Adotado | Baixo | Aviso MIT |
| Fontsource (Cinzel, EB Garamond, Inter) | fontsource/fontsource | Fontes servidas pelo próprio projeto, sem CDN | Código MIT; fontes OFL-1.1 | 5.3.x / 14/12/2026 | Adotado | A OFL exige que a licença acompanhe as fontes: entra na página de créditos (próximo PR da issue #3) | Licença OFL |
| i18next + react-i18next | i18next/i18next, i18next/react-i18next | Tradução da interface (issue #4) | MIT | 27.2.12 / 18.0.3, 13/12/2026 | Adotado | Baixo | Aviso MIT |
| Motion | motiondivision/motion | Animação da interface | MIT | 15.0.2 / 14/12/2026 | Adotar | Baixo | Aviso MIT |
| XState | statelyai/xstate | Máquinas de estado | MIT | 5.33.5 | Avaliar | Curva de aprendizado | Aviso MIT |
| honeycomb-grid | flauwekeul/honeycomb | Grade hexagonal | MIT | 4.1.5 / 19/02/2026 | Depois | Pouca atividade | Aviso MIT |
| rot.js | ondras/rot.js | Campo de visão, A*, masmorras | BSD-3-Clause | 2.2.1 / 13/11/2024 | Avaliar | Parado há 2 anos | Aviso BSD |
| EasyStar.js | prettymuchbryce/easystarjs | Caminho A* | MIT | 23/01/2024 | Alternativa | Parado | Aviso MIT |
| Colyseus | colyseus/colyseus | Salas autoritativas em tempo real | MIT | 0.18.12 / 12/12/2026 | Adotar | Versão 0.x; fixar a versão | Aviso MIT |
| NestJS | nestjs/nest | API | MIT | 12.6.3 / 14/12/2026 | Não adotado (16/12/2026): a API usa Fastify direto, veja docs/decisoes/ | Baixo | Aviso MIT |
| Fastify | fastify/fastify | Servidor HTTP | MIT | 5.12.10 / 16/12/2026 | Adotado na API (com @fastify/cookie, MIT) | Baixo | Aviso MIT |
| Prisma ORM | prisma/orm | Acesso ao banco e migrações | Apache-2.0 | 7.10.1 (8.0 em RC) | Adotado no @vtt/db (prisma, @prisma/client, @prisma/adapter-pg) | Não usar a RC | Aviso Apache |
| node-postgres (pg) | brianc/node-postgres | Driver do PostgreSQL usado pelo adaptador do Prisma e pelas migrações de descida | MIT | 8.23.1 / 16/12/2026 | Adotado no @vtt/db | Baixo | Aviso MIT |
| Better Auth | better-auth/better-auth | Autenticação | MIT | 1.7.30 / 14/12/2026 | Adotado na API | Biblioteca jovem | Aviso MIT |
| Zod | colinhacks/zod | Validação | MIT | 4.6.7 / 14/12/2026 | Adotado (contratos no protocol e formulários do cliente) | Baixo | Aviso MIT |
| Yjs | yjs/yjs | Edição colaborativa | MIT | 13.6.33 / 14/12/2026 | Depois (Etapa 11) | Baixo | Aviso MIT |
| BullMQ | taskforcesh/bullmq | Filas | MIT | 6.7.14 | Depois | Exige Redis | Aviso MIT |
| Pino | pinojs/pino | Logs | MIT | 10.4.0 | Adotar | Baixo | Aviso MIT |
| rpg-dice-roller | dice-roller/rpg-dice-roller | Notação de dados | MIT | 5.5.4 / 14/12/2026 | Adotar | Injetar RNG do servidor | Aviso MIT |
| dice-box | 3d-dice/dice-box | Dados 3D (BabylonJS) | MIT | 1.1.4 / 21/10/2024 | Avaliar | Parado; pacote pesado | Aviso MIT |
| Turborepo | vercel/turborepo | Monorepo | MIT | 2.11.14 | Adotado | Envia telemetria; desligada com `TURBO_TELEMETRY_DISABLED=1` no CI e no Docker | — |
| pnpm | pnpm/pnpm | Gerenciador de pacotes e workspaces | MIT | 10.34.10 / 14/12/2026 | Adotado | Baixo | — |
| TypeScript | microsoft/TypeScript | Linguagem | Apache-2.0 | 6.0.3 | Adotado | A 7.x ainda não é aceita pelo typescript-eslint (exige menos de 6.1); migrar quando for | — |

## Ferramentas de teste e CI (não distribuídas no produto)

| Nome | Finalidade | Licença | Versão | Decisão |
| --- | --- | --- | --- | --- |
| Vitest | Testes unitários e de integração | MIT | 5.1.2 | Adotar |
| fast-check | Testes baseados em propriedades | MIT | 4.11.0 | Adotar |
| Testcontainers | PostgreSQL real nos testes | MIT | 12.2.2 | Adotar |
| @colyseus/testing | Testes das salas | MIT | 0.18.6 | Adotar |
| Testing Library (react, user-event, jest-dom) | Testes de interface | MIT | 16.3.3 / 14.6.15 / 8.0.0 | Adotado |
| jsdom | DOM simulado nos testes | MIT | 31.3.0 | Adotado |
| eslint-plugin-react-hooks | Regras dos hooks do React | MIT | 7.1.1 | Adotado |
| MSW | Simulação de rede | MIT | 3.0.10 | Adotar |
| Playwright | End-to-end e regressão visual | Apache-2.0 | 1.66.0 | Adotado (roda na imagem Docker oficial `mcr.microsoft.com/playwright:v1.66.0-noble`) |
| @axe-core/playwright | Acessibilidade e contraste WCAG AA | MPL-2.0 | 4.14.1 | Adotado (só em teste) |
| impeccable (pbakaus/impeccable) | Detector de padrões visuais de IA nas telas (`e2e/padroes.spec.ts`); regras em `docs/regras-de-interface.md` | Apache-2.0, incluindo o binário `@impeccable/cli-linux-x64` | 4.13.16 (motor 0.1.51) | Adotado em 15/12/2026, só em teste. Usado só o comando `detect`, sem as skills de agente e sem a extensão. Lê a página aberta no Chromium do Playwright; na varredura de 15/12 não tentou nenhuma conexão externa (o binário tem endereços da API do Impeccable, usados por outros comandos) |
| k6 | Carga | AGPL-3.0 | — | Adotar (ferramenta externa) |
| ESLint + @eslint/js | Lint | MIT | 10.17.0 / 10.0.1 | Adotado |
| typescript-eslint | Regras de lint para TypeScript (modo estrito com tipos) | MIT | 8.76.0 | Adotado |
| Prettier + eslint-config-prettier | Formatação | MIT | 3.10.3 / 10.2.0 | Adotado |
| globals | Variáveis globais do Node para o ESLint | MIT | 17.15.0 | Adotado |
| @vitest/coverage-v8 | Cobertura de testes | MIT | 5.1.2 | Adotado |
| actions/checkout, actions/setup-node, pnpm/action-setup | GitHub Actions | MIT | v7, v7, v6 | Adotado |

### Ícones do game-icons (issue #3)

Opções comparadas em 14/12/2026:

| Opção | Licença | Avaliação |
| --- | --- | --- |
| Repositório game-icons/icons | CC BY 3.0 / CC0 | **Escolhido.** As pastas são separadas por autor, o que permite gerar os créditos por ícone, como a licença exige |
| @iconify-json/game-icons 1.2.4 | CC BY 3.0 | Traz todos os ícones, mas só com o autor genérico "GameIcons", sem o autor de cada ícone |
| react-icons (conjunto gi) | MIT no código; ícones CC BY 3.0 | Mesmo problema: não informa o autor de cada ícone |

O `tools/icones` lê o SVG de cada ícone selecionado, tira o fundo preto, recusa SVGs com elementos que não sejam caminhos e grava `packages/ui/src/icones/gerados.ts` com o autor, a licença e o endereço de origem. Para adicionar ícones: incluir no `selecao.json`, clonar github.com/game-icons/icons e rodar `pnpm icones:gerar <pasta do clone>`.

### Biblioteca de tradução (issue #4)

Opções comparadas em 14/12/2026:

| Opção | Licença | Situação | Avaliação |
| --- | --- | --- | --- |
| i18next + react-i18next | MIT | Ativos (13/12/2026), cerca de 10 mil estrelas | **Escolhido.** Não precisa de etapa de compilação, tipa as chaves a partir do JSON, tem plural, interpolação e o componente `Trans` para textos com links. Permite um pós-processador, usado no teste que acha textos fora da tradução |
| Lingui | MIT | Ativo | Bom, mas exige macro e compilação dos catálogos no build |
| react-intl (FormatJS) | BSD-3-Clause | Ativo | Mensagens ICU completas, porém mais verboso e sem tipagem das chaves sem ferramentas extras |
| typesafe-i18n | MIT | Sem atividade recente | Não usar |

### Verificação de licenças (issue #2)

Opções comparadas em 14/12/2026:

| Opção | Licença | Situação | Avaliação |
| --- | --- | --- | --- |
| `pnpm licenses list` (embutido no pnpm) | MIT | Mantido junto com o pnpm | **Escolhido.** Lê o workspace do pnpm corretamente e separa dependências de produto e de desenvolvimento, sem instalar nada novo |
| license-checker-rseidelsohn | BSD-3-Clause | Ativo (03/12/2026) | Bom, mas lê `node_modules` no formato do npm e tem problemas conhecidos com os links do pnpm |
| license-checker (davglass) | BSD-3-Clause | Sem atualização desde 01/2024 | Não usar: parado |
| LicenseFinder (Pivotal) | MIT | Arquivado em 2024 | Não usar: arquivado e exige Ruby |

O `pnpm licenses list` só lista as licenças e não falha sozinho. Por isso o pacote `tools/verificar-licencas` (cerca de 150 linhas, com testes) aplica a política de `tools/verificar-licencas/politica.json`:

- **Produto** (`dependencies`): só licenças permissivas da lista, mais a SIL OFL 1.1 das fontes (permite embutir as fontes em qualquer software, desde que a licença as acompanhe). GPL, AGPL, LGPL, licenças desconhecidas ou ausentes fazem o CI falhar.
- **Desenvolvimento** (`devDependencies`): a mesma lista, mais MPL-2.0 e CC-BY-3.0.
- **Exceções:** só com o nome do pacote, o motivo e uma linha neste inventário.

| Pacote | Licença | Chega por | Análise | Data |
| --- | --- | --- | --- | --- |
| elkjs 0.11.1 | EPL-2.0 | `prisma` → `@prisma/studio-core` (o `@prisma/client` declara o `prisma` como dependência par, por isso aparece também no produto) | Usado só para desenhar o diagrama do Prisma Studio, uma ferramenta local de desenvolvimento. O app, a API e o servidor de jogo nunca carregam o pacote, e ele não é modificado nem empacotado. A EPL-2.0 é copyleft fraco por arquivo e só pede o código-fonte de arquivos EPL modificados e distribuídos, o que não acontece aqui | 16/12/2026 |
| lightningcss 1.33.0 (e o binário lightningcss-linux-x64-gnu) | MPL-2.0 | `better-auth` → `vitest` (dependência par) → `vite` | O vitest já é ferramenta de teste do projeto, e a MPL-2.0 já é aceita em desenvolvimento. O pacote só aparece no produto porque o better-auth declara o vitest como dependência par para os utilitários de teste dele; a API não importa esses utilitários e nunca carrega o lightningcss | 16/12/2026 |

## Dados de regras

| Nome | Repositório | Licença | Situação | Decisão |
| --- | --- | --- | --- | --- |
| SRD 5.2.1 (PDF oficial) | dndbeyond.com/srd | CC-BY-4.0 | Publicado pela Wizards of the Coast | Fonte de verdade |
| 5e-srd-api (pasta packages/5e-database) | 5e-bits/5e-srd-api | Código MIT; conteúdo CC-BY-4.0 | Ativo; tem modelos 2024 e tradução pt-BR | Adotado (16/12/2026): importado no `content-srd`, commit ed73ede de 15/12/2026, textos da tradução pt-BR do próprio repositório |
| 5e-database | 5e-bits/5e-database | MIT | Arquivado em 02/10/2026 | Não usar (foi incorporado acima) |
| dnd5e para Foundry | foundryvtt/dnd5e | MIT | Ativo | Referência |

## Recursos visuais e fontes

| Nome | Uso | Licença | Atribuição |
| --- | --- | --- | --- |
| game-icons.net (repositório game-icons/icons, commit 82d9488 de 23/04/2026) | Ícones de habilidades, magias e itens. Adotado: 21 ícones selecionados em `packages/ui/src/icones/selecao.json` | CC BY 3.0 (autores Viscious Speed e Zeromancer: CC0), conforme o license.txt do repositório | Obrigatória, por autor. A página "Créditos e licenças" é gerada a partir dos dados de cada ícone |
| Lucide | Ícones de interface | ISC | Aviso de licença |
| Kenney | UI, tiles e sons provisórios | CC0, segundo o site; confirmar o License.txt de cada pacote | Não exigida |
| Poly Haven | Texturas | CC0, segundo o site; confirmar por recurso | Não exigida |
| Cinzel | Títulos | SIL OFL 1.1 | Incluir a licença |
| EB Garamond | Textos longos | SIL OFL 1.1 | Incluir a licença |

## Não usar

| Nome | Motivo |
| --- | --- |
| PathFinding.js | Nenhuma licença detectada |
| owlbear-rodeo/dice | GPL-3.0 |
| Owlbear Rodeo legacy | Uso não comercial apenas |
| JB2A | Termos próprios, provável proibição de redistribuição |
| downfallx/dnd-5e-srd-markdown | Licença não declarada; usar o PDF oficial |
