# M2 `rules-5e` (Motor de regras)

- Toda regra de D&D mora aqui, e só aqui, seguindo o SRD 5.2.1.
- Funções puras: sem relógio, rede, banco, React nem textos de interface. Nomes que aparecem na tela entram como rótulos injetados (veja `criarCalculosDaFicha`).
- Sorteio de dados sempre injetado, para os testes usarem valores fixos.
- Cobertura mínima de 90%. Helpers de teste ficam em `src/**/teste-*.ts` (fora do build e da cobertura).
- Só depende do `protocol`.

Regras gerais do projeto: `CLAUDE.md` na raiz. Contrato e dependências: `README.md` desta pasta.
