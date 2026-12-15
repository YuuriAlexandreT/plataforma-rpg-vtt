# M9 `web` (Cliente)

- Trabalhe dentro de `src/funcionalidades/<nome>`; a organização está no `README.md` desta pasta.
- Outra funcionalidade só pelo `index.ts` dela, e só se `tools/fronteiras/fronteiras.json` permitir. Exponha no `index.ts` só o que outra funcionalidade realmente usa.
- Rotas da funcionalidade no `rotas.tsx` dela; textos no `textos.pt-BR.json` dela, com chaves de primeiro nível próprias.
- Dados vêm dos adaptadores de `nucleo/demo` (e, no futuro, dos de HTTP e Colyseus); a tela nunca chama servidor direto.
- Testes de tela: `renderizarRota` de `src/teste/renderizar.tsx`. Capturas só na imagem Docker do CI.
- Os e2e esperam `data-pronta="sim"` na mesa e clicam pelas posições em `data-posicoes`; um menu com `size-0` conta como invisível para o Playwright.

Regras gerais do projeto: `CLAUDE.md` na raiz. Contrato e dependências: `README.md` desta pasta.
