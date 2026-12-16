# @vtt/db (M6 — Persistência)

Esquema Prisma, migrações e repositórios por entidade (campanhas, personagens, eventos e snapshots).

## Interface pública

- `@vtt/db`: `criarCliente({ url, esquema? })` abre a conexão (Prisma 7 com o adaptador `pg`).
- `criarRepositorioDeCampanhas(cliente)`: listar, buscar, criar, editar e arquivar campanhas, papel do usuário e participantes. Toda leitura passa pelo usuário: quem não participa não encontra a campanha.
- `criarRepositorioDeConvites(cliente)`: gravar um convite (o código vem sorteado da API; repetido devolve null) e aceitar (`codigoInvalido` ou `jaParticipa`).
- `semearExemplos(cliente, { hashDaSenha, conviteValeAte })`: as contas e campanhas da demonstração, com o convite DRAGAO-42.
- `aplicarMigracoes`, `desfazerMigracoes` e `listarMigracoes`.
- `@vtt/db/teste`: `criarBancoDeTeste()` cria um esquema novo do PostgreSQL com as migrações aplicadas e devolve o cliente e `descartar()`. Serve para os testes da API e do servidor de jogo.

Estado: demonstrativo. Funcional: esquema de usuários, sessões, contas de acesso, verificações, campanhas, participações e convites, com migração que sobe e desce. Repositórios de campanhas e convites validam com os esquemas do `protocol` o que entra e o que sai. Os personagens das campanhas vêm vazios até o M6 v2.

## Esquema e migrações

- `prisma/schema.prisma`: modelos e campos em português; tabelas e colunas em snake_case. `Usuario`, `Sessao`, `ContaDeAcesso` e `Verificacao` são os modelos que o Better Auth usa; a API mapeia os nomes dele para estes.
- `prisma/migracoes/<data>_<nome>/`: `migration.sql` sobe e `down.sql` desce. O Prisma não desce migrações; `desfazerMigracoes` aplica os `down.sql` na ordem inversa.
- Migração nova: `DATABASE_URL=... pnpm --filter @vtt/db exec prisma migrate dev --name <nome> --create-only`, depois gere a descida com `prisma migrate diff --from-schema prisma/schema.prisma --to-schema <esquema anterior> --script > down.sql` e confira à mão.
- O cliente gerado fica em `src/gerado/` (fora do git). O `pnpm install` gera (postinstall), e `typecheck`, `test` e `build` geram de novo antes.

## Dependências

`@vtt/protocol`. Externas: `@prisma/client`, `@prisma/adapter-pg`, `pg` e, em desenvolvimento, `prisma`.

## Como testar

Os testes usam um PostgreSQL de verdade. Localmente:

```
docker compose up -d banco
pnpm --filter @vtt/db test:coverage
```

O endereço vem de `DATABASE_URL_TESTE` (padrão `postgresql://vtt:vtt_local@localhost:5432/vtt`). No CI, o job de verificação sobe um PostgreSQL 18 como serviço.
