# @vtt/api (M7 — API)

Contas, campanhas, convites, permissões, biblioteca, personagens e arquivos, em NestJS com Fastify. As rotas HTTP serão descritas em OpenAPI, com os tipos do `protocol`.

## Interface pública

`src/index.ts`. Hoje só descreve o módulo.

Estado: Estrutura: ainda vazio.

## Dependências

`@vtt/protocol`, `@vtt/rules-5e`, `@vtt/content-srd`, `@vtt/db`.

## Como testar

```
pnpm --filter @vtt/api test:coverage
```
