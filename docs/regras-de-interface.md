# Regras de interface

Regras que toda tela segue. Vieram de três referências escolhidas pelo Yuri (15/12/2026):

- [anthropics/skills, frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) (Apache-2.0): os sinais de interface gerada por IA.
- [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0): o detector automático que roda no CI.
- [Roobyx/awesome-game-design](https://github.com/Roobyx/awesome-game-design) (CC-BY-4.0): UX de jogos, game feel e acessibilidade, com destaque para as [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/), o trabalho de Celia Hodent e a [Game UI Database](https://www.gameuidatabase.com/).

Regra do Yuri: **nunca implementar padrões visuais de IA.**

## 1. Nada de padrões de IA

O detector (`e2e/padroes.spec.ts`) passa por todas as telas a cada PR e falha se achar um destes:

- Brilho colorido em volta de elementos (`box-shadow` sem deslocamento na cor de destaque). Para mostrar "aceso", use preenchimento sólido e borda, como uma gema de verdade.
- Cards dentro de cards. Separe por espaço, título e linha divisória.
- Gradiente em texto, gradientes roxos ou ciano no escuro, halos radiais de fundo.
- Ícone num quadradinho arredondado em cima de cada título.
- Texto de interface menor que 12 px.
- Hierarquia plana: o título tem de ser pelo menos 1,25 vez maior que o texto.
- Linhas de texto com mais de 80 caracteres.
- Palavra sozinha na última linha de um parágrafo (use `text-pretty`).

Estes o detector não vê, e a revisão de cada PR confere:

- Rótulo em caixa alta com letras espaçadas acima de cada bloco. A Cinzel fica para títulos de verdade (nome do personagem, título da tela, nome de seção grande). Rótulos pequenos ficam em Inter, com só a primeira letra maiúscula.
- Dados emendados com ponto médio ("A · B · C"). Use rótulos ("CA 16, PV 24 de 31") ou uma lista de definição.
- Tudo em caixas iguais, com a mesma borda e o mesmo raio. A borda dourada marca o que é interativo ou o que está selecionado, não toda caixa.
- Emoji decorativo, texto de marketing ("Experiência imersiva!"), uma palavra do título em outra cor.
- Animação que não responde a uma ação do jogador.

## 2. HUD da mesa

- O mapa é o centro. Painéis ficam em colunas fora dele (opção C da [revisão de UX](https://claude.ai/artifact/M48SC3apKU91kHLnLjuZRw)); por cima do mapa só a iniciativa, o menu do alvo e os números de dano.
- Uma informação, um lugar. O grupo aparece à esquerda e não se repete no painel do Mestre.
- Toda ação tem resposta em menos de 100 ms: número flutuante, registro e mudança no recurso gasto (game feel).
- O que o jogador precisa decidir no turno fica embaixo, perto da barra de ações: vida, recursos e o alvo com a chance de acerto.

## 3. Acessibilidade em jogos

Além do WCAG 2.1 AA, que o axe já confere em todas as telas:

- **Cor nunca é o único sinal.** Aliado e inimigo diferem também pela forma (moldura do token e marcador na iniciativa), e a vida também mostra o número.
- Texto de interface com pelo menos 12 px, e as Configurações aumentam tudo.
- "Reduzir animações" desliga movimento que não seja essencial.
- Todo atalho de teclado tem um botão equivalente na tela.
- Estados (usada, disponível, escondido) têm texto para leitor de tela, não só ícone ou cor.
