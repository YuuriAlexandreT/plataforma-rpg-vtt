# @vtt/content-srd (M3 — Conteúdo do SRD)

O conteúdo de jogo do SRD 5.2.1 (CC-BY-4.0) em PT-BR: raças, classes, antecedentes, magias, itens e criaturas.

## Interface pública

Tudo sai de `src/index.ts`.

### SRD completo

- `carregarConteudo(tipo)`: todos os registros de um tipo (`racas`, `classes`, `subclasses`, `caracteristicas`, `antecedentes`, `magias`, `equipamentos`, `itensMagicos`, `criaturas`), no formato de `RegistroDe<tipo>` do protocolo. Cada tipo é carregado sob demanda.
- `buscarNoConteudo(tipo, id)`: um registro pelo identificador.
- `ATRIBUICAO_DO_SRD`: o texto de atribuição exigido pela licença (vem do protocolo). A página de Créditos do web mostra esse texto.

Classes, subclasses, características e magias são só as das 4 classes do MVP. Raças, antecedentes, equipamento, itens mágicos e criaturas vêm inteiros.

Os dados ficam em `src/dados/*.json`, gerados por `ferramentas/importar.ts` a partir de `5e-bits/5e-srd-api` (commit em `src/dados/fonte.json`). O importador junta os arquivos em inglês (números e listas) com a tradução pt-BR do mesmo repositório (textos) pelo `index`, converte pés em metros (5 pés = 1,5 m) e libras em quilos (metade). Não edite os JSON à mão. Para atualizar:

```
git clone https://github.com/5e-bits/5e-srd-api /tmp/5e-srd-api
pnpm --filter @vtt/content-srd importar /tmp/5e-srd-api
```

Depois atualize `COMMIT_DA_FONTE` no importador e rode os testes, que validam tudo contra os esquemas do protocolo.

### Amostra do protótipo

O pacote ainda serve uma **amostra** pequena, resumida por nós, que as telas usam:

- Criação de personagem: `OPCOES_DE_RACA`, `OPCOES_DE_CLASSE`, `OPCOES_DE_ANTECEDENTE`, `NOMES_DOS_ATRIBUTOS`, `SUGESTAO_DE_ATRIBUTOS`, `PERICIAS_DA_CLASSE`, `EQUIPAMENTO_DA_CLASSE` e o tipo `OpcaoDeCriacao<Id, Icone>`.
- Magias: `MAGIAS_DA_AMOSTRA` (30 magias).
- Itens: `CATALOGO_DE_ITENS`.
- Criaturas: `BIBLIOTECA_DE_CRIATURAS` (painel do Mestre) e `FICHAS_DO_EDITOR` (editor de cena).

Os ícones são nomes em texto (`as const`); quem usa confere contra a sua lista de ícones, como o app web faz com `satisfies … NomeDoIcone`.

O que é demonstrativo: a amostra. Ela some quando as telas passarem a usar `carregarConteudo`.

## Dependências

Só `@vtt/protocol`.

## Como testar

```
pnpm --filter @vtt/content-srd test:coverage
```

A cobertura mínima deste pacote é 70%. Os testes conferem a amostra contra as listas do contrato e validam cada registro de `src/dados` contra `ESQUEMAS_DE_CONTEUDO`.
