# @vtt/protocol (M1 — Contratos)

Os tipos que atravessam módulos: domínio (personagem, campanha, itens, magias, mesa, editor de cena, ferramentas do Mestre), os esquemas Zod que validam esses dados e o contrato HTTP da API. Não tem lógica.

## Interface pública

Tudo sai de `src/index.ts`. Nenhum outro arquivo pode ser importado de fora.

- `versaoDoProtocolo`: sobe a versão maior quando uma mudança quebra quem usa o pacote.
- Listas fechadas de identificadores (`ATRIBUTOS`, `RACAS`, `CLASSES`, `ANTECEDENTES`, `RARIDADES`, `ESPACOS`…) e os tipos derivados delas.
- Esquemas Zod de conta (`esquemaDeCadastro`, `esquemaDeEntrada`, `esquemaDeConta`…), de campanha e convite (`esquemaDeCampanha`, `esquemaDeNovaCampanha`, `esquemaDeCodigoDeConvite`…) e de personagem (`esquemaDePersonagem`). As mensagens de erro são chaves de tradução (`ERROS_DE_VALIDACAO`). Os tipos `Personagem`, `Campanha`, `Conta` etc. são derivados dos esquemas.
- `CONTRATO_DA_API`: cada operação HTTP com método, caminho, se exige sessão, e os esquemas de entrada e saída. `EntradaDe<"entrar">` e `SaidaDe<"listarCampanhas">` dão os tipos. `ERROS_DA_API` e `esquemaDeErroDaApi` descrevem as respostas de erro.
- Tipos do domínio. Os que carregam ícone recebem o tipo do ícone como parâmetro, porque o contrato não conhece o pacote de interface: o app usa `Personagem<NomeDoIcone>`.

## Dependências

Nenhum módulo interno. Externa: `zod`.

## O que é funcional

Os esquemas de conta, campanha, convite e personagem e o contrato da API (v1, issue #47). Os tipos de itens, magias, mesa, editor e Mestre ainda são só formato, sem esquema.

## Como mudar

Mudança de contrato vai num PR próprio (`contrato/<assunto>`) direto para a `main`, revisado pelos donos dos módulos que usam o tipo.

## Como testar

```
pnpm --filter @vtt/protocol test
```
