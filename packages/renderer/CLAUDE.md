# M5 `renderer` (Renderizador)

- PixiJS 8 + pixi-viewport, fora do React: o estado vem de fora, o motor desenha e avisa cliques.
- Três caminhos: contratos (`@vtt/renderer`, sem PixiJS), motores (`/pixi`, carregado sob demanda) e falsos (`/teste`). Mudou um método do motor? Mude o contrato e o motor falso juntos.
- Desempenho: tokens viram texturas (um Graphics por token derrubava o fps); cliques no chão vêm do evento `clicked` do pixi-viewport.
- Os motores publicam `data-pronta`, `data-posicoes` e `data-geometria` no elemento para os testes de navegador clicarem no canvas.
- Pode depender de `protocol` e `ui`.

Regras gerais do projeto: `CLAUDE.md` na raiz. Contrato e dependências: `README.md` desta pasta.
