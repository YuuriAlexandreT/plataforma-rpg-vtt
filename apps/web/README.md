# @vtt/web (M9 — Cliente)

O app no navegador: todas as telas, em React 19 + Vite, com a mesa e o editor desenhados pelo `@vtt/renderer`.

## Organização

O código fica em `src/funcionalidades/<nome>`, cada uma com `paginas/`, `componentes/`, `estado/`, `rotas.tsx`, `textos.pt-BR.json`, testes e um `index.ts` com o que as outras podem usar:

| Funcionalidade | O que tem |
| --- | --- |
| `nucleo` | Rota raiz, sessão, fonte de dados (demonstração ou API), i18n, fundo, estados de carga, moldura do personagem |
| `conta` | Tela inicial, Entrar, Criar conta, Recuperar senha, Senha nova |
| `campanhas` | Salão das campanhas, convite, seleção de personagem |
| `personagem` | Criador em 7 passos e ficha |
| `inventario` | Inventário com arrastar e baú |
| `magias` | Livro de magias |
| `mesa` | Mesa de jogo, HUD, coluna do grupo, painel lateral, fichas em abas e a faixa do Mestre |
| `mestre` | Editor de cena, painel do Mestre e espaço do Mestre (Roteiro) |
| `configuracoes` | Configurações: nome de exibição, tamanho do texto, alto contraste, reduzir animações, dados animados ou rápidos e volumes |
| `plataforma` | Catálogo de componentes, créditos, página não encontrada |

Uma funcionalidade usa o `nucleo` à vontade e as outras só pelo `index.ts`, e só as que `tools/fronteiras/fronteiras.json` permite. O lint recusa o resto. `src/rotas.tsx` e `src/textos.ts` só juntam as rotas e os textos de todas.

## Fonte de dados

As telas de conta e campanhas usam só a interface `FonteDeDados` (`nucleo/dados/tipos.ts`), por `dados()`. Há duas fontes:

- **Demonstração** (padrão, e a do protótipo publicado): `nucleo/dados/fonteDaDemo.ts`, sobre os adaptadores de `nucleo/demo`. Tudo fica no navegador.
- **API** (`VITE_FONTE_DE_DADOS=api`): `nucleo/dados/fonteDaApi.ts`, que monta as chamadas com o `CONTRATO_DA_API` do `@vtt/protocol` e valida as respostas. Em desenvolvimento, o Vite repassa `/api` para a API local (`API_LOCAL`, padrão `http://localhost:3000`). `VITE_CONTA_DE_TESTE=sim` liga o atalho com a conta de exemplo da API.

Para rodar com a API: suba a API (veja `apps/api/README.md`) e então `VITE_FONTE_DE_DADOS=api VITE_CONTA_DE_TESTE=sim pnpm --filter @vtt/web dev`.

Os fluxos de ponta a ponta com a API e o banco de verdade ficam em `e2e-api/` e rodam com `playwright.api.config.ts`, que sobe a API e o web sozinho. Precisam de um banco descartável (a preparação aplica as migrações e regrava os exemplos):

```
docker compose up -d banco
pnpm turbo run build --filter @vtt/api...
DATABASE_URL=postgresql://vtt:vtt_local@localhost:5432/vtt pnpm --filter @vtt/web e2e:api
```

No CI, o job "Fluxos de ponta a ponta com a API" roda isso na imagem do Playwright com um PostgreSQL de serviço.

As preferências das Configurações ficam no navegador (`nucleo/demo/configuracoes.ts`) e valem na hora. O alto contraste liga o tema do `@vtt/ui` pelo atributo `data-alto-contraste`. Com dados animados, a mesa mostra um d20 que gira e só resolve o ataque quando ele para; com dados rápidos ou animações reduzidas (na tela ou no sistema), o resultado aparece na hora. Os volumes ficam guardados, mas o som só chega com a mesa de jogo.

O que é demonstrativo: personagens, inventário, magias, mesa e as ferramentas do Mestre ainda usam só os adaptadores de `nucleo/demo` e a amostra do `@vtt/content-srd`. Com a API, as campanhas chegam sem personagens até o M6 v2.

## Dependências

`@vtt/protocol`, `@vtt/rules-5e`, `@vtt/content-srd`, `@vtt/ui`, `@vtt/renderer`.

## Como testar

```
pnpm --filter @vtt/web test:coverage   # testes de componentes e telas (jsdom)
docker compose run --rm interface      # testes no navegador e capturas, na imagem do CI
```

Os testes de navegador ficam em `e2e/<funcionalidade>/` (e `e2e/transversal/` para os que passam por todas as telas), e as capturas em `e2e/capturas/<funcionalidade>/`. Para rodar só os de uma funcionalidade: `pnpm --filter @vtt/web e2e mesa/` (fora do Docker, as capturas podem diferir por alguns pixels).

Projetos Playwright: `chromium` (telas), `mesa` (mesa e editor, em série, com SwiftShader), `desempenho` (fps, sozinho) e `padroes` (detector de padrões visuais de IA).
