# @vtt/rules-5e (M2 — Motor de regras)

Toda regra de D&D 5e (SRD 5.2.1) do projeto. TypeScript puro: não lê relógio, rede, banco nem React, e todo sorteio de dado é injetado.

## Interface pública

Tudo sai de `src/index.ts`.

- Básicas: `modificador`, `bonusDeProficiencia`, `mediaDoDado`, `nivelNaFaixa`.
- Tabelas do SRD: `DADO_DE_VIDA`, `RESISTENCIAS_DA_CLASSE`, `DESLOCAMENTO_DA_RACA`, `PERICIAS`, `BENEFICIOS_DO_ANTECEDENTE`.
- Ficha: `vidaMaxima`, `classeDeArmadura`, `proficiencia` e `criarCalculosDaFicha(rotulos)`, que devolve iniciativa, deslocamento, testes de resistência, perícias, percepção passiva, CD e ataque de magia. Cada número vem como `ValorComOrigem` (total e partes). Os cálculos que citam um nome recebem os rótulos do idioma da interface, para o motor não guardar textos.
- Magias: `ehConjurador`, `ATRIBUTO_DE_CONJURACAO`, `espacosDeMagia`, `maiorCirculo`, `limiteDePreparadas`, `quantosTruques`.
- Inventário: `cabeNoEspaco`, `espacoParaEquipar`, `moverItem`, `destinoAutomatico`, `cargaTotal`, `capacidadeDeCarga`.
- Dados: `danoMedio`, `rolarDano(expressao, sortear)`.
- Mesa: `ehChao`, `distancia`, `chanceDeAcerto`, `ordemDeIniciativa`.
- Encontros: `orcamentoDoGrupo`, `dificuldade`, `xpDoEncontro(encontro, xpDe)`.

O que é demonstrativo: os cálculos cobrem só o que o protótipo mostra hoje. O ciclo `resolver(estado, comando, dados)` que devolve eventos chega com a versão de combate.

## Dependências

Só `@vtt/protocol`.

## Como testar

```
pnpm --filter @vtt/rules-5e test:coverage
```

A cobertura mínima deste pacote é 90%.
