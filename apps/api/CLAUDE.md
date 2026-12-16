# M7 `api` (API)

- Fastify com Better Auth. As rotas vêm do `CONTRATO_DA_API` do `protocol`: operação nova entra primeiro no contrato (PR próprio), depois o tratador aqui em `src/rotas/`.
- Erros voltam com código do protocolo (`{ erro: "semPermissao" }`), nunca com texto. Use `FalhaDaApi`.
- Relógio, sorteio e envio de e-mail são injetados em `criarApi`; os testes usam `criarApiDeTeste` e `criarNavegador` (`src/teste/api.ts`) contra um PostgreSQL real.
- Toda rota de campanha confere o papel: quem não participa recebe 404, quem não é Mestre recebe 403 nas ações do Mestre.
- Pode depender de `protocol`, `rules-5e`, `content-srd` e `db`.

Regras gerais do projeto: `CLAUDE.md` na raiz. Contrato e dependências: `README.md` desta pasta.
