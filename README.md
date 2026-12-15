# Plataforma de RPG digital (VTT)

Um RPG multiplayer no navegador. O grupo joga uma campanha compatível com a quinta edição como se fosse um videogame tático. O Mestre conduz a história com controle total.

> **Estado atual:** Etapa 2 (identidade visual e interface) em andamento.
> **Protótipo navegável (dados de exemplo):** tela inicial, entrar, criar conta e recuperar senha. As contas são simuladas no navegador: qualquer e-mail com a senha `demo1234` entra, e `mestre@exemplo.com` simula um e-mail já cadastrado. Depois de entrar: salão das campanhas, convite por código (`DRAGAO-42`) e seleção de personagem. "Jogar" abre a mesa de jogo (veja abaixo). Na campanha em que você é o Mestre ("A Cripta do Rei Esquecido"), "Abrir a mesa como Mestre" abre a mesa com a aba Mestre do painel da direita: você joga a vez de cada combatente (Fim do turno passa para o próximo), desfaz qualquer passo (Desfazer ou Ctrl+Z), sobrescreve o dano do último ataque, esconde ou mostra tokens aos jogadores, cobre ou revela as salas com névoa e escreve notas secretas (as mesmas do painel). "Abrir o editor de cena" leva ao editor: ferramentas para selecionar, erguer paredes, pôr portas, luzes, objetos e criaturas e cobrir quadrados com névoa (teclas 1 a 7), painel de propriedades da peça escolhida e Desfazer/Refazer (Ctrl+Z e Ctrl+Y). "Abrir o painel do Mestre" leva ao painel com três abas: Encontros (lista com a dificuldade calculada para o grupo pela tabela de orçamento de XP do SRD 5.2.1, biblioteca de criaturas para arrastar ou pôr com +, e "Levar para o editor de cena", que põe as criaturas escondidas no mapa), Grupo (personagens e orçamento) e Notas secretas. Na tela Entrar, "Entrar com a conta de teste" pula a digitação. "Criar personagem" abre o assistente de criação em 7 passos (raça, classe, antecedente, atributos, perícias, equipamento, aparência e história), com dados de exemplo do SRD; o personagem criado aparece na seleção. "Ver ficha" abre a ficha do personagem: resumo de combate, atributos em medalhões, testes de resistência, perícias e traços. Passar o mouse ou focar um número mostra a conta dele; os números seguem o SRD de forma simplificada até o motor de regras da Etapa 4. A aba Inventário tem o boneco com os espaços de equipamento, a mochila e o baú do grupo: arraste os itens para equipar, trocar ou passar para o baú (ou, pelo teclado, Enter no item e Enter no destino). A cor da borda mostra a raridade, a dica compara com o item equipado, e a CA da ficha acompanha o que está equipado. O inventário volta ao inicial quando a página é recarregada. Para clérigos e magos há também a aba Magias, com o livro de magias: truques e magias por círculo, espaços de magia como gemas (clique para gastar ou devolver, e Descanso longo restaura), CD e ataque com a conta, e preparar com um clique até o limite do nível. A Irmã Seren, clériga de nível 5, mostra vários círculos; as magias são uma amostra do SRD com textos resumidos. A mesa de jogo mostra o mapa de exemplo em PixiJS no meio de três colunas: à esquerda o grupo (nome completo, classe, nível e vida) e o quadro de quem está selecionado (CA, vida e, num inimigo, a chance de acerto); no meio o mapa, com a iniciativa em cima (nome e vida de cada combatente) e a barra de ações embaixo (vida, ação, bônus, reação, movimento e Fim do turno); à direita um painel com as abas Registro, Fichas e, para o Mestre, Mestre, que pode ser recolhido para dar mais espaço ao mapa. A aba Registro avisa quantas entradas novas chegaram enquanto estava fechada. Passe o mouse no chão para ver o caminho e clique para andar; clique num inimigo para abrir o menu com Atacar (com a chance e o dano previstos), Examinar e Conversar. Clicar em alguém do grupo, ou num aliado no mapa, abre a ficha dele numa aba da aba Fichas ("Fichas do grupo" abre todas); o jogo segue ao lado, e o olho no canto do retrato centraliza a câmera. Na mesa do Mestre, o menu das criaturas também tem "Ficha", com a ficha resumida. Arraste com o botão direito e use a roda do mouse para mover e aproximar a câmera. Os outros combatentes ainda não agem, e `?tokens=200` no endereço enche o mapa de criaturas para medir o desempenho. As configurações (nome, tamanho do texto, reduzir animações e volumes) ficam guardadas no navegador.
> O que funciona de verdade: a estrutura do monorepo, o CI, a verificação de licenças e o tema visual (cores, fontes, botões, painéis, dicas, menus, barras de vida e ícones), visível no catálogo de componentes, e a página "Créditos e licenças", gerada automaticamente.
> Ainda não há regras implementadas de verdade. O `protocol` já tem os tipos do domínio usados pelo protótipo, o `rules-5e` tem os cálculos que o protótipo mostra e o `content-srd` tem a amostra de conteúdo do SRD e o `renderer` tem a mesa e o editor em PixiJS (os quatro no estado "demonstrativo"); os módulos `api`, `game-server` e `db` estão vazios (estado "estrutura"). A modularização em andamento está descrita na [proposta aprovada em 15/12/2026](https://claude.ai/artifact/3XVJKy18oe7obBq2W7DGLU).

## Princípios

1. **Facilidade:** tudo funciona por botões e interações visuais. Comandos de texto são só um atalho opcional.
2. **Imersão:** a experiência se inspira nos RPGs táticos modernos (barra de ações, retratos, iniciativa, menus contextuais).
3. **Automação:** o servidor calcula as regras, os dados e o dano.
4. **Reaproveitamento:** usar bibliotecas e recursos gratuitos com licença verificada. Veja o [inventário](docs/dependencias.md).
5. **Integração:** token, ficha, combate e inventário leem a mesma entidade.
6. **Qualidade:** nada é aprovado sem testes automáticos.
7. **Escalabilidade:** a arquitetura é modular, e o motor de regras fica separado da interface.

## Documentos

- [Plano completo da Etapa 1](https://claude.ai/artifact/Bp6J2XmJSf3e7MWxLYRmQz): análise de referências, arquitetura, banco de dados, telas, MVP, testes, riscos e custos.
- [Decisões registradas](docs/decisoes/)
- [Inventário de dependências e recursos externos](docs/dependencias.md)
- [Estados das funcionalidades e critérios de pronto](docs/processo.md)

## Como rodar localmente

### Com Docker Compose (recomendado para conferir)

Só precisa do [Docker](https://docs.docker.com/get-docker/). Na pasta do projeto:

```bash
docker compose run --rm verificacao
```

Esse comando copia o código para um contêiner limpo com Node 24, instala as dependências e roda a mesma verificação do CI: formatação, lint, tipos, testes com cobertura e licenças. No fim aparece "Todas as licenças estão de acordo com a política".

Os testes de interface no navegador (acessibilidade, contraste, teclado e regressão visual das telas) rodam com:

```bash
docker compose run --rm interface
```

Quando uma tela muda de propósito, as capturas de referência precisam ser regravadas e revisadas no PR:

```bash
ATUALIZAR_CAPTURAS=1 docker compose run --rm interface
```

No fim, o projeto `padroes` passa o detector do [Impeccable](https://github.com/pbakaus/impeccable) por todas as telas e falha se achar um padrão visual de IA (brilho colorido, cartão dentro de cartão, texto pequeno demais, entre outros). As regras de interface estão em [`docs/regras-de-interface.md`](docs/regras-de-interface.md).

As capturas ficam em `apps/web/e2e/capturas`. Elas são sempre gravadas na imagem Docker oficial do Playwright, a mesma do CI, porque fontes renderizadas em outro sistema mudam alguns pixels.

O banco PostgreSQL das próximas etapas já pode ser iniciado com:

```bash
docker compose --profile banco up -d banco
```

### Direto no computador

Precisa do Node 22.12 ou mais novo (recomendado: 24) e do pnpm, que vem com o Node via Corepack:

```bash
corepack enable
pnpm install
pnpm test          # testes de todos os módulos
pnpm check         # tudo o que o CI verifica
```

Para abrir o protótipo no navegador:

```bash
pnpm --filter @vtt/web dev
```

e acesse o endereço que aparecer (normalmente http://localhost:5173). O catálogo de componentes fica em `/catalogo` e os créditos em `/creditos`, com links no rodapé da tela inicial.

Outros comandos: `pnpm icones:gerar <pasta>` (importa ícones novos do game-icons, veja `docs/dependencias.md`), `pnpm lint`, `pnpm typecheck`, `pnpm format` (formata o código) e `pnpm licenses:check`.

## Textos e tradução

Nenhum texto da interface fica no código. Os textos ficam em:

- `apps/web/src/funcionalidades/<nome>/textos.pt-BR.json`: telas do app, um arquivo por funcionalidade (juntados em `apps/web/src/textos.ts`).
- `packages/ui/src/i18n/pt-BR.json`: textos internos dos componentes, como a descrição das barras de vida e os nomes dos ícones.

Um teste renderiza cada tela com todos os textos traduzidos marcados entre ⟦ ⟧ e falha se aparecer qualquer texto sem a marca. Dados que não são interface, como nomes de autores e textos de licença, ficam num elemento com `data-sem-traducao`.

## Arquitetura (resumo)

- **Cliente:** React 19, Vite, PixiJS 8 com pixi-viewport, Zustand, Tailwind e Radix.
- **Servidores:** Colyseus para as salas de jogo ao vivo (autoritativo). NestJS com Fastify para a API.
- **Persistência:** PostgreSQL com Prisma 7. Imagens em armazenamento compatível com S3.
- **Motor de regras:** pacote TypeScript puro (`rules-5e`). Ele recebe comandos e devolve eventos.

Estrutura planejada do monorepo (pnpm + Turborepo):

```
apps/web          cliente React + mesa PixiJS
apps/api          NestJS: contas, campanhas, biblioteca, arquivos
apps/game-server  salas Colyseus: sessão ao vivo, combate
packages/rules-5e     motor de regras puro
packages/protocol     comandos, eventos e esquemas Zod
packages/content-srd  importador do SRD 5.2.1
packages/db           esquema Prisma e migrações
packages/ui           componentes visuais do tema
packages/renderer     camada PixiJS
tools/fronteiras          quem pode depender de quem (lint e teste)
tools/verificar-licencas  bloqueia dependências com licença fora da política
```

Cada módulo tem um `README.md` com o contrato e um `CLAUDE.md` com as regras para quem trabalha nele usando o Claude. O guia geral está no [`CLAUDE.md`](CLAUDE.md) da raiz.

## Licenças

- **Código:** [GNU AGPL-3.0](LICENSE), versão 3 ou posterior.
- **Regras:** o conteúdo de regras vem do System Reference Document 5.2.1 da Wizards of the Coast LLC, sob [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/). O texto de atribuição exigido virá do preâmbulo do SRD e ficará na tela "Créditos e licenças".
- **Ícones, fontes e arte:** cada recurso mantém a licença própria, registrada em [docs/dependencias.md](docs/dependencias.md).

Este projeto não é afiliado à Wizards of the Coast nem a qualquer outra empresa citada como referência.
