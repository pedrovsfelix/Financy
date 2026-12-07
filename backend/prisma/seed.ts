import "dotenv/config";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client.js";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("Variável de ambiente DATABASE_URL não configurada.");
}

const adapter = new PrismaLibSql({ url: databaseUrl });
const prisma = new PrismaClient({ adapter });

const hashPassword = async (plainPassword: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainPassword, salt);
};

async function main() {
  console.log("🌱 Iniciando seed...");

  const email = "admin@financy.com";
  const hashedPassword = await hashPassword("admin123");

  const admin = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      name: "Administrador",
      email,
      password: hashedPassword,
    },
  });

  console.log("✅ Usuário seed pronto!");
  console.log("📧 Email:", admin.email);
  console.log("🔑 Senha padrão: admin123");
  console.log("👤 ID:", admin.id);
  console.log("✨ Seed concluído!");
}

main()
  .catch((e) => {
    console.error("❌ Erro ao executar seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
