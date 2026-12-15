# @vtt/renderer (M5 — Renderização)

A mesa de jogo e o editor de cena em PixiJS 8 + pixi-viewport, fora do React: quem usa manda o estado, o motor desenha e avisa cliques.

## Interface pública

Três caminhos de importação:

- `@vtt/renderer`: os contratos, sem PixiJS. `MotorDeMesa`, `MotorDeEditor`, `OpcoesDaMesa`, `OpcoesDoEditor`, `CriarMesa`, `CriarEditor`, `CaminhosDoIcone`, `TAMANHO_DO_QUADRADO` e `quadradoNoPonto`.
- `@vtt/renderer/pixi`: os motores de verdade, `MotorDaMesa` e `MotorDoEditor` (cada um com `criar(elemento, cena, opcoes)`, que devolve `null` sem WebGL). Importe este caminho sob demanda (`import()`), para o PixiJS ficar fora do pacote inicial do app.
- `@vtt/renderer/teste`: `MesaFalsa` e `EditorFalso`, que seguem os mesmos contratos e guardam as chamadas, para testes sem WebGL.

O renderer não conhece a lista de ícones: as opções recebem `caminhosDoIcone(nome)` (caminhos SVG 512×512) e, no editor, `iconeDaCriatura(tipo)`.

O que é demonstrativo: o mapa da mesa ainda tem as passagens da cena de exemplo desenhadas à mão; paredes, visão e névoa de verdade chegam com a Etapa 5.

## Dependências

`@vtt/protocol`, `pixi.js` e `pixi-viewport`.

## Como testar

```
pnpm --filter @vtt/renderer test:coverage
```

A cobertura mínima é 70% e vale para os contratos e os motores falsos. Os motores PixiJS precisam de WebGL e são testados pelos testes de navegador do app web (projetos Playwright "mesa" e "desempenho").
