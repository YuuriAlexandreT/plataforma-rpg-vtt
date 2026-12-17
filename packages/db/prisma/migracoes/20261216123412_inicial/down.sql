-- DropForeignKey
ALTER TABLE "public"."sessoes" DROP CONSTRAINT "sessoes_usuario_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."contas_de_acesso" DROP CONSTRAINT "contas_de_acesso_usuario_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."participacoes" DROP CONSTRAINT "participacoes_campanha_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."participacoes" DROP CONSTRAINT "participacoes_usuario_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."convites" DROP CONSTRAINT "convites_campanha_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."convites" DROP CONSTRAINT "convites_criado_por_fkey";

-- DropTable
DROP TABLE "public"."usuarios";

-- DropTable
DROP TABLE "public"."sessoes";

-- DropTable
DROP TABLE "public"."contas_de_acesso";

-- DropTable
DROP TABLE "public"."verificacoes";

-- DropTable
DROP TABLE "public"."campanhas";

-- DropTable
DROP TABLE "public"."participacoes";

-- DropTable
DROP TABLE "public"."convites";

-- DropEnum
DROP TYPE "public"."papel";

-- DropEnum
DROP TYPE "public"."cor_da_campanha";

