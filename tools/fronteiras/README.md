# @vtt/fronteiras

A tabela de quem pode depender de quem (`fronteiras.json`) e o que a faz valer.

- `pacotes`: para cada módulo (M1 a M9), a pasta e os módulos internos de que ele pode depender.
- `ferramentas`: pacotes do monorepo que não são módulos; eles não dependem de nenhum módulo.
- `funcionalidadesDoWeb`: para cada funcionalidade de `apps/web/src/funcionalidades`, as outras que ela pode usar. Todas podem usar o `nucleo`, e o `nucleo` não usa nenhuma.

O que faz a tabela valer:

- O `eslint.config.js` da raiz gera, com `regrasDeFronteira`, regras `no-restricted-imports`: um import de módulo não permitido falha no lint, e uma funcionalidade só importa outra pelo `index.ts` dela.
- Os testes deste pacote leem todos os `package.json` e falham se algum declarar dependência interna fora da tabela, se a tabela tiver ciclo ou se existir pasta de funcionalidade fora dela. Eles também conferem que um import proibido de propósito faz o lint falhar.

Mudar a tabela é uma decisão de arquitetura: registre o motivo em `docs/decisoes.md` e peça a revisão do dono de cada módulo afetado.

```
pnpm --filter @vtt/fronteiras test:coverage
```
