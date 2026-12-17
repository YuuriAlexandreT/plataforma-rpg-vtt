# Os testes do banco e da API rodam num PostgreSQL de verdade, um esquema por execução

- Data: 16/12/2026
- Motivo: O critério do M6 pede migrações que sobem e descem num PostgreSQL real, e os testes de permissão da API só valem com o banco de verdade. O CI sobe um PostgreSQL 18 como serviço; em casa, `docker compose up -d banco`. Cada arquivo de teste cria o próprio esquema (`@vtt/db/teste`), então os testes rodam em paralelo sem se atrapalhar. O Prisma não desce migrações, por isso cada uma tem um `down.sql`.
