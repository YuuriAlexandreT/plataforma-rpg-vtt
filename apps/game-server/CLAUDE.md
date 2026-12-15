# M8 `game-server` (Servidor de jogo)

- Salas Colyseus autoritativas: comando → validação (Zod e permissão) → `rules-5e` → eventos gravados e enviados. Ainda vazio.
- O estado enviado a cada jogador é filtrado pela visão dele.
- Pode depender de `protocol`, `rules-5e` e `db`.

Regras gerais do projeto: `CLAUDE.md` na raiz. Contrato e dependências: `README.md` desta pasta.
