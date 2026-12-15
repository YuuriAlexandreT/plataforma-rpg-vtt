# @vtt/ui (M4 — Sistema visual)

O tema e os componentes React do jogo: cores, fontes, botões, painéis, dicas, menus, abas, barras de vida, ícones (game-icons, gerados por `tools/icones`) e a página de créditos.

## Interface pública

Tudo sai de `src/index.ts` (componentes, `icones`, `nomesDosIcones`, `recursosDaUi` e o tipo `NomeDoIcone`) e o tema de `@vtt/ui/tema.css`. O pacote publica o código-fonte: o app compila direto dele.

Estado: Funcional: é o tema usado em todas as telas, com testes de cada componente.

## Dependências

Pacotes externos de interface (React, Radix, fontes); nenhum módulo interno.

## Como testar

```
pnpm --filter @vtt/ui test:coverage
```
