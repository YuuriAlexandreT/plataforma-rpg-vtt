# @vtt/api (M7 — API)

Contas, campanhas, convites e permissões, em Fastify com Better Auth. Depois: biblioteca, personagens e arquivos.

## Interface pública

`src/index.ts`: `criarApi(dependencias)` devolve o servidor Fastify e a autenticação; `lerConfiguracao(process.env)`; `criarCarteiroDeRegistro()`.

As rotas são as do `CONTRATO_DA_API` do `@vtt/protocol` (método, caminho, se exige sessão, esquemas de entrada e saída). Para cada operação, o servidor:

1. valida a entrada com o esquema do protocolo (400 `dadosInvalidos`, com o primeiro erro de cada campo como chave de tradução);
2. confere a sessão quando a operação exige (401 `naoAutenticado`);
3. chama o tratador e valida a saída antes de responder.

Os erros saem como `{ erro: <código de ERROS_DA_API> }`, nunca com texto. As rotas próprias do Better Auth ficam em `/autenticacao/*`.

Permissões nas campanhas: quem não participa recebe 404 (não fica sabendo que a campanha existe); só o Mestre edita, arquiva e gera convites; qualquer participante vê a campanha e os participantes.

Estado: demonstrativo. Funcional: cadastro, entrada, saída, sessão por cookie, renomear, recuperação de senha, campanhas, convites e permissões (issue #53). O e-mail de recuperação ainda não sai de verdade: o carteiro de registro escreve o link no log, até haver um provedor de e-mail.

## Dependências

`@vtt/protocol`, `@vtt/db` (e, depois, `@vtt/rules-5e` e `@vtt/content-srd`). Externas: `fastify`, `@fastify/cookie`, `better-auth`, `zod`.

## Como rodar

```
docker compose up -d banco
cp apps/api/.env.example apps/api/.env
pnpm --filter @vtt/db migrar          # com DATABASE_URL do .env exportada
pnpm turbo run build --filter @vtt/api...
pnpm --filter @vtt/api semear         # contas de exemplo, senha demo1234
pnpm --filter @vtt/api iniciar
```

## Como testar

```
docker compose up -d banco
pnpm --filter @vtt/api test:coverage
```

Os testes sobem a API inteira com `servidor.inject`, num esquema próprio do PostgreSQL, com relógio fixo, sorteio previsível e o carteiro que guarda as mensagens (`src/teste/api.ts`).
