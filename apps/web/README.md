# @vtt/web (M9 — Cliente)

O app no navegador: todas as telas, em React 19 + Vite, com a mesa e o editor desenhados pelo `@vtt/renderer`.

## Organização

O código fica em `src/funcionalidades/<nome>`, cada uma com `paginas/`, `componentes/`, `estado/`, `rotas.tsx`, `textos.pt-BR.json`, testes e um `index.ts` com o que as outras podem usar:

| Funcionalidade | O que tem |
| --- | --- |
| `nucleo` | Rota raiz, sessão, adaptadores de dados de demonstração (campanhas, contas, configurações), i18n, fundo, estados de carga, moldura do personagem |
| `conta` | Tela inicial, Entrar, Criar conta, Recuperar senha |
| `campanhas` | Salão das campanhas, convite, seleção de personagem |
| `personagem` | Criador em 7 passos e ficha |
| `inventario` | Inventário com arrastar e baú |
| `magias` | Livro de magias |
| `mesa` | Mesa de jogo, HUD, coluna do grupo, painel lateral, fichas em abas e a faixa do Mestre |
| `mestre` | Editor de cena, painel do Mestre e espaço do Mestre (Roteiro) |
| `configuracoes` | Configurações |
| `plataforma` | Catálogo de componentes, créditos, página não encontrada |

Uma funcionalidade usa o `nucleo` à vontade e as outras só pelo `index.ts`, e só as que `tools/fronteiras/fronteiras.json` permite. O lint recusa o resto. `src/rotas.tsx` e `src/textos.ts` só juntam as rotas e os textos de todas.

O que é demonstrativo: não há servidor ainda. Os dados vêm dos adaptadores em `nucleo/demo` e da amostra do `@vtt/content-srd`, e ficam no navegador.

## Dependências

`@vtt/protocol`, `@vtt/rules-5e`, `@vtt/content-srd`, `@vtt/ui`, `@vtt/renderer`.

## Como testar

```
pnpm --filter @vtt/web test:coverage   # testes de componentes e telas (jsdom)
docker compose run --rm interface      # testes no navegador e capturas, na imagem do CI
```

Os testes de navegador ficam em `e2e/<funcionalidade>/` (e `e2e/transversal/` para os que passam por todas as telas), e as capturas em `e2e/capturas/<funcionalidade>/`. Para rodar só os de uma funcionalidade: `pnpm --filter @vtt/web e2e mesa/` (fora do Docker, as capturas podem diferir por alguns pixels).

Projetos Playwright: `chromium` (telas), `mesa` (mesa e editor, em série, com SwiftShader), `desempenho` (fps, sozinho) e `padroes` (detector de padrões visuais de IA).
