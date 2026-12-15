# @vtt/game-server (M8 — Servidor de jogo)

As salas ao vivo em Colyseus: recebe comandos, valida a permissão, chama o `rules-5e`, grava os eventos e envia o estado filtrado pela visão de cada jogador; histórico, desfazer e chat.

## Interface pública

`src/index.ts`. As mensagens de sala serão definidas no `protocol`.

Estado: Estrutura: ainda vazio.

## Dependências

`@vtt/protocol`, `@vtt/rules-5e`, `@vtt/db`.

## Como testar

```
pnpm --filter @vtt/game-server test:coverage
```
