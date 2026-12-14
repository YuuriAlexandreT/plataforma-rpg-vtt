# Plataforma de RPG digital (VTT)

Um RPG multiplayer no navegador. O grupo joga uma campanha compatível com a quinta edição como se fosse um videogame tático. O Mestre conduz a história com controle total.

> **Estado atual:** Etapa 1 (pesquisa, planejamento e arquitetura) concluída e validada em 14/12/2026.
> Ainda não há código. A Etapa 2 (identidade visual e interface) é a próxima.

## Princípios

1. **Facilidade:** tudo funciona por botões e interações visuais. Comandos de texto são só um atalho opcional.
2. **Imersão:** a experiência se inspira nos RPGs táticos modernos (barra de ações, retratos, iniciativa, menus contextuais).
3. **Automação:** o servidor calcula as regras, os dados e o dano.
4. **Reaproveitamento:** usar bibliotecas e recursos gratuitos com licença verificada. Veja o [inventário](docs/dependencias.md).
5. **Integração:** token, ficha, combate e inventário leem a mesma entidade.
6. **Qualidade:** nada é aprovado sem testes automáticos.
7. **Escalabilidade:** a arquitetura é modular, e o motor de regras fica separado da interface.

## Documentos

- [Plano completo da Etapa 1](https://claude.ai/artifact/Bp6J2XmJSf3e7MWxLYRmQz): análise de referências, arquitetura, banco de dados, telas, MVP, testes, riscos e custos.
- [Decisões registradas](docs/decisoes.md)
- [Inventário de dependências e recursos externos](docs/dependencias.md)
- [Estados das funcionalidades e critérios de pronto](docs/processo.md)

## Arquitetura (resumo)

- **Cliente:** React 19, Vite, PixiJS 8 com pixi-viewport, Zustand, Tailwind e Radix.
- **Servidores:** Colyseus para as salas de jogo ao vivo (autoritativo). NestJS com Fastify para a API.
- **Persistência:** PostgreSQL com Prisma 7. Imagens em armazenamento compatível com S3.
- **Motor de regras:** pacote TypeScript puro (`rules-5e`). Ele recebe comandos e devolve eventos.

Estrutura planejada do monorepo (pnpm + Turborepo):

```
apps/web          cliente React + mesa PixiJS
apps/api          NestJS: contas, campanhas, biblioteca, arquivos
apps/game-server  salas Colyseus: sessão ao vivo, combate
packages/rules-5e     motor de regras puro
packages/protocol     comandos, eventos e esquemas Zod
packages/content-srd  importador do SRD 5.2.1
packages/db           esquema Prisma e migrações
packages/ui           componentes visuais do tema
packages/renderer     camada PixiJS
```

## Licenças

- **Código:** [GNU AGPL-3.0](LICENSE), versão 3 ou posterior.
- **Regras:** o conteúdo de regras vem do System Reference Document 5.2.1 da Wizards of the Coast LLC, sob [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/). O texto de atribuição exigido virá do preâmbulo do SRD e ficará na tela "Créditos e licenças".
- **Ícones, fontes e arte:** cada recurso mantém a licença própria, registrada em [docs/dependencias.md](docs/dependencias.md).

Este projeto não é afiliado à Wizards of the Coast nem a qualquer outra empresa citada como referência.
