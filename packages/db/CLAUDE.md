# M6 `db` (Persistência)

- Esquema Prisma 7, migrações (com `down.sql`) e repositórios por entidade. Os testes rodam num PostgreSQL real (`docker compose up -d banco`), um esquema por execução via `@vtt/db/teste`.
- Só depende do `protocol`. Quem chama os repositórios são a `api` e o `game-server`; o web nunca.

Regras gerais do projeto: `CLAUDE.md` na raiz. Contrato e dependências: `README.md` desta pasta.
