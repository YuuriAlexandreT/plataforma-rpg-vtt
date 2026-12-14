# Inventário de dependências e recursos externos

Conferido em 14/12/2026 na API do GitHub (licença, último push, arquivamento) e no registro npm (versão e licença).
Os estados possíveis são: **Adotar** (entra no MVP), **Avaliar** (precisa de prova de conceito), **Depois** (etapa futura), **Referência** (só para estudo) e **Não usar**.

## Bibliotecas de código

| Nome | Repositório | Finalidade | Licença | Versão / última atividade | Decisão | Riscos | Atribuição |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PixiJS | pixijs/pixijs | Renderização 2D WebGL/WebGPU da mesa | MIT | 8.23.0 / 13/12/2026 | Adotar | Baixo | Aviso MIT |
| pixi-viewport | pixijs-userland/pixi-viewport | Câmera, zoom, pinça | MIT | 7.1.0 / 01/12/2026 | Adotar | Comunidade pequena | Aviso MIT |
| pixi-filters | pixijs/filters | Efeitos visuais | MIT | 6.1.5 / 09/12/2026 | Adotar | Baixo | Aviso MIT |
| @pixi/sound | pixijs/sound | Áudio | MIT | 6.2.0 / 11/12/2026 | Depois (Etapa 12) | Baixo | Aviso MIT |
| React | facebook/react | Interface | MIT | 19.3.1 | Adotar | Baixo | Aviso MIT |
| Vite | vitejs/vite | Build | MIT | 8.4.3 / 14/12/2026 | Adotar | Baixo | — |
| TanStack Router | TanStack/router | Rotas | MIT | 1.171.0 / 14/12/2026 | Adotar | Baixo | Aviso MIT |
| Zustand | pmndrs/zustand | Estado do cliente | MIT | 5.1.0 / 07/12/2026 | Adotar | Baixo | Aviso MIT |
| Tailwind CSS | tailwindlabs/tailwindcss | Estilos | MIT | 4.3.5 / 09/12/2026 | Adotar | Baixo | — |
| Radix Primitives | radix-ui/primitives | Menus, diálogos e tooltips acessíveis | MIT | 13/12/2026 | Adotar | Baixo | Aviso MIT |
| shadcn/ui | shadcn-ui/ui | Componentes copiados para o projeto | MIT | 10/12/2026 | Adotar | Precisa de retematização | Aviso MIT |
| Motion | motiondivision/motion | Animação da interface | MIT | 15.0.2 / 14/12/2026 | Adotar | Baixo | Aviso MIT |
| XState | statelyai/xstate | Máquinas de estado | MIT | 5.33.5 | Avaliar | Curva de aprendizado | Aviso MIT |
| honeycomb-grid | flauwekeul/honeycomb | Grade hexagonal | MIT | 4.1.5 / 19/02/2026 | Depois | Pouca atividade | Aviso MIT |
| rot.js | ondras/rot.js | Campo de visão, A*, masmorras | BSD-3-Clause | 2.2.1 / 13/11/2024 | Avaliar | Parado há 2 anos | Aviso BSD |
| EasyStar.js | prettymuchbryce/easystarjs | Caminho A* | MIT | 23/01/2024 | Alternativa | Parado | Aviso MIT |
| Colyseus | colyseus/colyseus | Salas autoritativas em tempo real | MIT | 0.18.12 / 12/12/2026 | Adotar | Versão 0.x; fixar a versão | Aviso MIT |
| NestJS | nestjs/nest | API | MIT | 12.6.3 / 14/12/2026 | Adotar | Baixo | Aviso MIT |
| Fastify | fastify/fastify | Servidor HTTP | MIT | 5.12.9 / 14/12/2026 | Adotar | Baixo | Aviso MIT |
| Prisma ORM | prisma/orm | Acesso ao banco e migrações | Apache-2.0 | 7.10.1 (8.0 em RC) | Adotar 7.x | Não usar a RC | Aviso Apache |
| Better Auth | better-auth/better-auth | Autenticação | MIT | 1.7.30 / 14/12/2026 | Adotar | Biblioteca jovem | Aviso MIT |
| Zod | colinhacks/zod | Validação | MIT | 4.6.7 / 14/12/2026 | Adotar | Baixo | Aviso MIT |
| Yjs | yjs/yjs | Edição colaborativa | MIT | 13.6.33 / 14/12/2026 | Depois (Etapa 11) | Baixo | Aviso MIT |
| BullMQ | taskforcesh/bullmq | Filas | MIT | 6.7.14 | Depois | Exige Redis | Aviso MIT |
| Pino | pinojs/pino | Logs | MIT | 10.4.0 | Adotar | Baixo | Aviso MIT |
| rpg-dice-roller | dice-roller/rpg-dice-roller | Notação de dados | MIT | 5.5.4 / 14/12/2026 | Adotar | Injetar RNG do servidor | Aviso MIT |
| dice-box | 3d-dice/dice-box | Dados 3D (BabylonJS) | MIT | 1.1.4 / 21/10/2024 | Avaliar | Parado; pacote pesado | Aviso MIT |
| Turborepo | vercel/turborepo | Monorepo | MIT | 2.11.14 | Adotar | Baixo | — |

## Ferramentas de teste e CI (não distribuídas no produto)

| Nome | Finalidade | Licença | Versão | Decisão |
| --- | --- | --- | --- | --- |
| Vitest | Testes unitários e de integração | MIT | 5.1.2 | Adotar |
| fast-check | Testes baseados em propriedades | MIT | 4.11.0 | Adotar |
| Testcontainers | PostgreSQL real nos testes | MIT | 12.2.2 | Adotar |
| @colyseus/testing | Testes das salas | MIT | 0.18.6 | Adotar |
| Testing Library | Testes de interface | MIT | — | Adotar |
| MSW | Simulação de rede | MIT | 3.0.10 | Adotar |
| Playwright | End-to-end | Apache-2.0 | 1.66.0 | Adotar |
| @axe-core/playwright | Acessibilidade | MPL-2.0 | 4.14.1 | Adotar (só em teste) |
| k6 | Carga | AGPL-3.0 | — | Adotar (ferramenta externa) |

## Dados de regras

| Nome | Repositório | Licença | Situação | Decisão |
| --- | --- | --- | --- | --- |
| SRD 5.2.1 (PDF oficial) | dndbeyond.com/srd | CC-BY-4.0 | Publicado pela Wizards of the Coast | Fonte de verdade |
| 5e-srd-api (pasta packages/5e-database) | 5e-bits/5e-srd-api | Código MIT; conteúdo CC-BY-4.0 | Ativo; tem modelos 2024 | Adotar como fonte de importação |
| 5e-database | 5e-bits/5e-database | MIT | Arquivado em 02/10/2026 | Não usar (foi incorporado acima) |
| dnd5e para Foundry | foundryvtt/dnd5e | MIT | Ativo | Referência |

## Recursos visuais e fontes

| Nome | Uso | Licença | Atribuição |
| --- | --- | --- | --- |
| game-icons.net | Ícones de habilidades, magias e itens | CC BY 3.0 (alguns CC0) | Obrigatória, por autor |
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
