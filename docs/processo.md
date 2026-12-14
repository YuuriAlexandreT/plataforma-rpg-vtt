# Processo de trabalho

## Estados de uma funcionalidade

Cada funcionalidade é uma issue com um rótulo de estado:

- `estado: pendente`
- `estado: em desenvolvimento`
- `estado: testado e aprovado`. Só recebe este rótulo depois dos testes automáticos no CI, do critério de aprovação da issue verificado e da revisão do Yuri.

Uma tela pronta não significa funcionalidade concluída.

## Etapas

Cada etapa é um *milestone*. A etapa seguinte só começa depois que a anterior é aprovada.

## Ciclo de cada implementação

1. Identificar o problema.
2. Pesquisar soluções existentes e consultar o GitHub.
3. Comparar bibliotecas e verificar licenças. Registrar em `docs/dependencias.md`.
4. Definir a solução técnica e planejar a integração.
5. Implementar.
6. Testar, corrigir e documentar.
7. Abrir o pull request para revisão do Yuri.

## Regra de pronto

- Testes automáticos passando no CI.
- Cobertura de pelo menos 90% no pacote `rules-5e` e de 70% no restante.
- Critério de aprovação da issue verificado.
- O README indica o que funciona de verdade e o que ainda é demonstrativo.

## Licenças de dependências

Nenhuma dependência GPL ou AGPL de terceiros entra sem análise registrada. Ferramentas usadas só em teste, como o k6, ficam fora do produto distribuído.
