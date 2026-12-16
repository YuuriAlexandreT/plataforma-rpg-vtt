# A API usa Fastify direto, sem NestJS, com as rotas montadas a partir do contrato do protocol

- Data: 16/12/2026
- Motivo: O plano previa NestJS sobre Fastify. Na prática, as rotas já estão descritas no `CONTRATO_DA_API` do `@vtt/protocol` (método, caminho, sessão e esquemas Zod de entrada e saída), então a API só precisa percorrer essa tabela e ligar cada operação a uma função. O NestJS traria decoradores e injeção por metadados, que não combinam com `isolatedModules` e `verbatimModuleSyntax` do projeto, sem ganho para esse desenho. A injeção de dependências fica explícita em `criarApi`, e o Better Auth continua cuidando das contas e sessões. Cancela a linha "NestJS" da decisão de stack de 14/12/2026.
