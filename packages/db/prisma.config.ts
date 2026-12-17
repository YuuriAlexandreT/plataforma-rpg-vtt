import { defineConfig } from "prisma/config";

// Sem DATABASE_URL (como no `prisma generate` do CI), usa um endereço local
// que nunca é acessado: gerar o cliente não precisa de banco.
const urlDoBanco = process.env["DATABASE_URL"] ?? "postgresql://vtt:vtt_local@localhost:5432/vtt";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migracoes" },
  datasource: { url: urlDoBanco },
});
