# @vtt/content-srd (M3 — Conteúdo do SRD)

O conteúdo de jogo do SRD 5.2.1 (CC-BY-4.0) em PT-BR: raças, classes, antecedentes, magias, itens e criaturas.

## Interface pública

Tudo sai de `src/index.ts`. Hoje o pacote serve só uma **amostra** pequena, resumida por nós, que o protótipo usa:

- Criação de personagem: `OPCOES_DE_RACA`, `OPCOES_DE_CLASSE`, `OPCOES_DE_ANTECEDENTE`, `NOMES_DOS_ATRIBUTOS`, `SUGESTAO_DE_ATRIBUTOS`, `PERICIAS_DA_CLASSE`, `EQUIPAMENTO_DA_CLASSE` e o tipo `OpcaoDeCriacao<Id, Icone>`.
- Magias: `MAGIAS_DA_AMOSTRA` (30 magias).
- Itens: `CATALOGO_DE_ITENS`.
- Criaturas: `BIBLIOTECA_DE_CRIATURAS` (painel do Mestre) e `FICHAS_DO_EDITOR` (editor de cena).

Os ícones são nomes em texto (`as const`); quem usa confere contra a sua lista de ícones, como o app web faz com `satisfies … NomeDoIcone`.

O que é demonstrativo: a amostra some quando o importador do SRD completo (a partir de `5e-bits/5e-srd-api`) chegar.

## Dependências

Só `@vtt/protocol`.

## Como testar

```
pnpm --filter @vtt/content-srd test:coverage
```

A cobertura mínima deste pacote é 70%. Os testes conferem a amostra contra as listas do contrato (raças, classes, antecedentes, atributos e criaturas do editor).
