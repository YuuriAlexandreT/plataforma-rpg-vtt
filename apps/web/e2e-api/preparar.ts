import { execFileSync } from "node:child_process";

/** Aplica as migrações e regrava os dados de exemplo antes dos fluxos. */
export default function preparar(): void {
  if (process.env["DATABASE_URL"] === undefined) {
    throw new Error("Defina DATABASE_URL com um banco descartável para os fluxos com a API.");
  }
  execFileSync("pnpm", ["--filter", "@vtt/db", "migrar"], { stdio: "inherit" });
  execFileSync("pnpm", ["--filter", "@vtt/api", "semear"], { stdio: "inherit" });
}
