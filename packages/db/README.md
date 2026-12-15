# @vtt/db (M6 — Persistência)

Esquema Prisma, migrações e repositórios por entidade (campanhas, personagens, eventos e snapshots).

## Interface pública

`src/index.ts`. Hoje só descreve o módulo; os repositórios chegam com a onda de persistência.

Estado: Estrutura: ainda vazio.

## Dependências

`@vtt/protocol`.

## Como testar

```
pnpm --filter @vtt/db test:coverage
```
