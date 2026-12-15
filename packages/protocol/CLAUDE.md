# M1 `protocol` (Contratos)

- Só tipos, constantes de lista e (em breve) esquemas Zod. Nenhuma lógica.
- Não depende de nenhum módulo interno.
- Tipos com ícone recebem o tipo do ícone como parâmetro (`Personagem<Icone>`), para não depender do `ui`.
- Mudança que quebra quem usa sobe a versão maior de `versaoDoProtocolo` e precisa da revisão dos donos de todos os módulos (todos dependem deste).
- Mantenha os PRs deste módulo pequenos e separados do código que usa o campo novo.

Regras gerais do projeto: `CLAUDE.md` na raiz. Contrato e dependências: `README.md` desta pasta.
