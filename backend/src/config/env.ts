import "dotenv/config";

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Variável de ambiente obrigatória ausente: ${name}. Verifique seu arquivo .env (baseado em .env.example).`,
    );
  }
  return value;
}

const rawPort = process.env.PORT ?? "4000";
const port = Number(rawPort);
if (!Number.isInteger(port) || port <= 0) {
  throw new Error(`Variável de ambiente PORT inválida: "${rawPort}".`);
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: port,
  CORS_ORIGIN: process.env.CORS_ORIGIN?.trim() || "http://localhost:5173",
  DATABASE_URL: requireEnv("DATABASE_URL"),
  JWT_SECRET: requireEnv("JWT_SECRET"),
} as const;
