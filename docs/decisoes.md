# Decisões registradas

| Data | Decisão | Motivo |
| --- | --- | --- |
| 14/12/2026 | Regras base: SRD 5.2.1 (regras de 2024), licença CC-BY-4.0 | São as regras atuais e permitem uso comercial com atribuição |
| 14/12/2026 | Escopo do MVP: Guerreiro, Ladino, Clérigo e Mago, níveis 1 a 20, com a subclasse do SRD de cada uma | Decisão do Yuri |
| 14/12/2026 | Idioma: português do Brasil, com i18n desde o início | O público é brasileiro; outros idiomas ficam para depois |
| 14/12/2026 | Plataforma: navegador em computador no MVP; tablet e celular depois | Prioridade para a mesa completa com mouse e teclado |
| 14/12/2026 | Código aberto sob AGPL-3.0 | É aberto, mas quem hospedar uma versão modificada também precisa abrir o código |
| 14/12/2026 | Dedicação: cerca de 6 h por semana do Yuri para testar, revisar e aprovar; o Claude escreve o código | As entregas vêm em partes pequenas, e cada uma pode ser revisada em até 1 hora |
| 14/12/2026 | Stack: TypeScript, React + Vite, PixiJS 8, Colyseus, NestJS + Fastify, PostgreSQL + Prisma 7, Better Auth | A justificativa está na seção 5 do plano da Etapa 1 |
| 14/12/2026 | Não usar VTTs open source como base de código | Os disponíveis são AGPL de outros projetos, desktop, ou sem licença comercial |
| 14/12/2026 | TypeScript 6.0 em vez do 7.0 | O typescript-eslint ainda não aceita o TypeScript 7. Migrar quando aceitar |
| 14/12/2026 | Verificação de licenças com o `pnpm licenses` e uma política própria em `tools/verificar-licencas` | Não exige dependência nova e entende o workspace do pnpm. A comparação está em docs/dependencias.md |
| 14/12/2026 | Arquivos Markdown ficam fora do Prettier | Evita reformatar as tabelas dos documentos a cada alteração |
| 14/12/2026 | Paleta da seção 9 do plano aprovada no teste de contraste WCAG AA (axe), com tons auxiliares claros e escuros | O teste roda no CI a cada PR sobre o catálogo de componentes |
| 14/12/2026 | Capturas de referência gravadas só na imagem Docker oficial do Playwright | A renderização de fontes muda entre sistemas e causaria falsos erros |
| 14/12/2026 | O pacote `ui` é publicado como código-fonte TypeScript, sem etapa de build | O Vite compila junto com o app; menos configuração |
| 14/12/2026 | Ícones do game-icons importados por um script próprio, com o autor de cada ícone | A licença CC BY 3.0 exige crédito por autor, e os pacotes prontos não trazem essa informação |
| 14/12/2026 | Navegação por âncora (#/creditos) só até a issue #5 | O TanStack Router entra junto com as telas de verdade |
| 14/12/2026 | Tradução com i18next: o app tem o namespace `web` e o pacote `ui` tem o namespace `ui` | Cada pacote mantém seus textos; o app junta os dois |
| 14/12/2026 | Teste de i18n por marcação: em modo de verificação, todo texto traduzido aparece entre ⟦ ⟧ e o teste acusa qualquer texto visível ou atributo acessível sem a marca | Pega texto fixo de verdade, inclusive `aria-label`, sem depender de regra de lint |
| 14/12/2026 | Contas do protótipo são simuladas no navegador (`apps/web/src/demo`), com a senha `demo1234` | A autenticação de verdade é da Etapa 3; o protótipo precisa mostrar carregamento e erro |
| 14/12/2026 | Mensagens de validação são chaves de tradução dentro dos esquemas Zod | Mantém a regra de nenhum texto fixo no código |
| 15/12/2026 | Projeto dividido em 9 módulos com dono, interface pública única e branches `modulo/<nome>`; a Fase 0 só muda código de lugar | Permitir que várias pessoas, cada uma usando o Claude, trabalhem em paralelo sem conflito. Proposta aprovada pelo Yuri |
| 15/12/2026 | Pacotes internos publicam o código-fonte na condição de export `fonte`; o app web compila direto dele, e serviços Node usam o `dist` | O app não precisa esperar o build dos pacotes, e o `tsc` continua gerando o pacote para o servidor |
| 15/12/2026 | Tipos com ícone recebem o tipo do ícone como parâmetro (`Personagem<NomeDoIcone>`) | O contrato não depende do pacote de interface |
| 15/12/2026 | Cálculos que citam nomes (atributo, classe, raça, antecedente) são criados no `rules-5e` com rótulos injetados (`criarCalculosDaFicha`) | O motor não guarda textos de interface, e a ficha continua mostrando exatamente as mesmas explicações |
| 15/12/2026 | A amostra de conteúdo (raças, classes, antecedentes, 30 magias, itens e criaturas) mora no `content-srd`, com ícones em texto `as const`; o app confere os ícones com `satisfies` | O conteúdo fica num só lugar, pronto para o importador do SRD substituir, sem o pacote depender da interface |
| 15/12/2026 | A mesa e o editor PixiJS moram no `renderer`, em três caminhos: contratos (`@vtt/renderer`), motores (`/pixi`, carregado sob demanda) e motores falsos (`/teste`); os ícones entram por `caminhosDoIcone` | O PixiJS continua fora do pacote inicial, o motor falso segue o mesmo contrato do real e o renderer não depende do pacote de interface |
| 15/12/2026 | O app web é dividido em `src/funcionalidades/<nome>`; uma funcionalidade usa outra só pelo `index.ts` dela, e as dependências só seguem um sentido (magias → personagem → inventario; mesa → personagem, inventario, magias, mestre). A faixa do Mestre fica em `mesa`, a moldura do personagem no `nucleo` e `METROS_POR_QUADRADO` no `rules-5e` | Sem ciclos entre funcionalidades, cada uma pode ter dono e testes próprios |
| 15/12/2026 | Cada funcionalidade do web declara as suas rotas (`rotas.tsx`) e os seus textos (`textos.pt-BR.json`, com chaves de primeiro nível próprias); `src/rotas.tsx` e `src/textos.ts` só juntam tudo | Duas pessoas em telas diferentes não editam mais o mesmo arquivo de rotas nem o mesmo JSON de textos |
| 15/12/2026 | As fronteiras entre módulos ficam em `tools/fronteiras/fronteiras.json`, aplicadas pelo lint (`no-restricted-imports`) e por um teste dos `package.json`; o dono de cada pasta fica em `.github/CODEOWNERS`. A tabela segue a proposta, com dois acréscimos: o web usa o `content-srd` (amostra do protótipo) e o `renderer` pode usar o `ui` (tokens de cor) | O acoplamento não volta depois de corrigido, e cada PR pede a revisão do dono certo |
