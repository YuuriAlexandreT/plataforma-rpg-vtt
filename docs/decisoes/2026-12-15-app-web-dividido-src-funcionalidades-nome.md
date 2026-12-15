# O app web é dividido em `src/funcionalidades/<nome>`; uma funcionalidade usa outra só pelo `index.ts` dela, e as dependências só seguem um sentido (magias → personagem → inventario; mesa → personagem, inventario, magias, mestre). A faixa do Mestre fica em `mesa`, a moldura do personagem no `nucleo` e `METROS_POR_QUADRADO` no `rules-5e`

- Data: 15/12/2026
- Motivo: Sem ciclos entre funcionalidades, cada uma pode ter dono e testes próprios
