# @vtt/rules-5e (M2 — Motor de regras)

Toda regra de D&D 5e (SRD 5.2.1) do projeto. TypeScript puro: não lê relógio, rede, banco nem React, e todo sorteio de dado é injetado.

## Interface pública

Tudo sai de `src/index.ts`.

- Básicas: `modificador`, `bonusDeProficiencia`, `mediaDoDado`, `nivelNaFaixa`.
- Tabelas do SRD: `DADO_DE_VIDA`, `RESISTENCIAS_DA_CLASSE`, `DESLOCAMENTO_DA_RACA`, `PERICIAS`, `BENEFICIOS_DO_ANTECEDENTE`.
- Ficha: `vidaMaxima`, `classeDeArmadura`, `proficiencia` e `criarCalculosDaFicha(rotulos)`, que devolve iniciativa, deslocamento, testes de resistência, perícias, percepção passiva, CD e ataque de magia. Cada número vem como `ValorComOrigem` (total e partes). Os cálculos que citam um nome recebem os rótulos do idioma da interface, para o motor não guardar textos.
- Progressão das classes (níveis 1 a 20): `recursosDaClasse` (Retomar o Fôlego, Surto de Ação, Indomável, maestrias, Ataque Furtivo, Canalizar Divindade, Recuperação Arcana, grimório), `ataquesPorAcao`, `margemDeCritico` (Campeão), `aumentosDeAtributo`, `limiteDeAtributo`, `resistenciasPorNivel` (Mente Escorregadia), `limiteDeEspecializacoes` e `caracteristicasAteONivel(classe, nivel, caracteristicas, subclasse?)`, que recebe o conteúdo do SRD injetado e troca os marcadores de subclasse pelas características dela.
- Raças: `visaoNoEscuro(raca, linhagem?)`, `soproDraconico(nivel)` e o elfo da floresta a 10,5 m.
- A ficha considera as escolhas opcionais do personagem: perícias da raça, Especialização, Ordem Divina Taumaturgo (Arcanismo e Religião) e estilo de luta Defesa na CA.
- Magias: `ehConjurador`, `ATRIBUTO_DE_CONJURACAO`, `espacosDeMagia`, `maiorCirculo`, `limiteDePreparadas`, `quantosTruques`.
- Inventário: `cabeNoEspaco`, `espacoParaEquipar`, `moverItem`, `destinoAutomatico`, `cargaTotal`, `capacidadeDeCarga(forca, raca?)` (o golias carrega o dobro).
- Dados: `lerExpressao`, `danoMedio`, `rolarExpressao(expressao, sortear)`, `rolarDano`, `rolarD20(sortear, modo)` com vantagem e desvantagem. O `Sorteio` é sempre injetado; `sorteioDeAleatorio(fonte)` adapta uma fonte uniforme e `criarGerador(semente)` dá uma sequência repetível para testes. O teste estatístico rola 100 mil vezes cada dado (d4 a d100), a vantagem e 2d6 e aplica o qui-quadrado a 0,1%.
- Mesa: `ehChao`, `distancia`, `chanceDeAcerto`, `ordemDeIniciativa`.
- Encontros: `orcamentoDoGrupo`, `dificuldade`, `xpDoEncontro(encontro, xpDe)`.

Os testes conferem as tabelas do motor contra as tabelas de nível do SRD publicadas pelo 5e-srd-api (`src/regras/referencia/niveis-do-srd.json`) e calculam a ficha das 2.880 combinações do MVP (4 classes, 20 níveis, 9 raças, 4 antecedentes) contra uma conta feita à parte.

O que ainda não existe: o ciclo `resolver(estado, comando, dados)` que devolve eventos chega com a versão de combate.

## Dependências

Só `@vtt/protocol`.

## Como testar

```
pnpm --filter @vtt/rules-5e test:coverage
```

A cobertura mínima deste pacote é 90%.
