# @vtt/protocol (M1 — Contratos)

Os tipos que atravessam módulos: domínio (personagem, campanha, itens, magias, mesa, editor de cena, ferramentas do Mestre), e depois comandos, eventos e esquemas Zod. Não tem lógica.

## Interface pública

Tudo sai de `src/index.ts`. Nenhum outro arquivo pode ser importado de fora.

- `versaoDoProtocolo`: sobe a versão maior quando uma mudança quebra quem usa o pacote.
- Listas fechadas de identificadores (`ATRIBUTOS`, `RACAS`, `CLASSES`, `ANTECEDENTES`, `RARIDADES`, `ESPACOS`…) e os tipos derivados delas.
- Tipos do domínio. Os que carregam ícone recebem o tipo do ícone como parâmetro, porque o contrato não conhece o pacote de interface: o app usa `Personagem<NomeDoIcone>`.

## Dependências

Nenhum módulo interno.

## Como mudar

Mudança de contrato vai num PR próprio (`contrato/<assunto>`) direto para a `main`, revisado pelos donos dos módulos que usam o tipo.

## Como testar

```
pnpm --filter @vtt/protocol test
```
