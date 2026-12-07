import type { Prisma } from "../generated/prisma/client.js";
import {
  forbiddenError,
  notFoundError,
  unauthenticatedError,
} from "../graphql/errors.js";
import { prismaClient } from "../lib/prisma.js";

function ensureUserId(authenticatedUserId: string): string {
  const normalized = authenticatedUserId.trim();
  if (!normalized) {
    throw unauthenticatedError("Autenticação obrigatória.");
  }
  return normalized;
}

/**
 * Garante que qualquer filtro Prisma de leitura ou agregação seja sempre
 * escopado para o userId vindo do contexto JWT (sobrescrevendo qualquer valor externo).
 */
export function scopeToUser<T extends Record<string, unknown>>(
  authenticatedUserId: string,
  filter?: T,
): Omit<T, "userId"> & { userId: string } {
  const userId = ensureUserId(authenticatedUserId);
  return {
    ...(filter ?? ({} as T)),
    userId,
  };
}

/**
 * Valida se o recurso pertence ao usuário autenticado (proteção contra IDOR).
 * Lança erro GraphQL FORBIDDEN caso o dono seja diferente.
 */
export function assertOwnership(
  resourceOwnerId: string,
  authenticatedUserId: string,
  resourceName = "recurso",
): void {
  const userId = ensureUserId(authenticatedUserId);
  if (resourceOwnerId !== userId) {
    throw forbiddenError(
      `Você não tem permissão para acessar este(a) ${resourceName}.`,
    );
  }
}

/**
 * Busca uma categoria por ID validando existência (NOT_FOUND) e propriedade (FORBIDDEN).
 * Reutilizável em edição, exclusão e validação de vínculo em transações.
 */
export async function findOwnedCategoryOrThrow(
  categoryId: string,
  authenticatedUserId: string,
) {
  const userId = ensureUserId(authenticatedUserId);

  const category = await prismaClient.category.findUnique({
    where: { id: categoryId },
  });

  if (!category) {
    throw notFoundError("Categoria não encontrada.");
  }

  assertOwnership(category.userId, userId, "categoria");
  return category;
}

/**
 * Valida a propriedade de categoryId quando informado na criação/edição de transações,
 * impedindo que um usuário vincule uma categoria pertencente a outro usuário.
 */
export async function assertCategoryOwnershipIfProvided(
  categoryId: string | null | undefined,
  authenticatedUserId: string,
) {
  if (categoryId === undefined || categoryId === null) {
    return null;
  }

  return findOwnedCategoryOrThrow(categoryId, authenticatedUserId);
}

/**
 * Busca uma transação por ID validando existência (NOT_FOUND) e propriedade (FORBIDDEN).
 * Reutilizável em visualização individual, edição e exclusão de transações.
 */
export async function findOwnedTransactionOrThrow(
  transactionId: string,
  authenticatedUserId: string,
) {
  const userId = ensureUserId(authenticatedUserId);

  const transaction = await prismaClient.transaction.findUnique({
    where: { id: transactionId },
    include: { category: true },
  });

  if (!transaction) {
    throw notFoundError("Transação não encontrada.");
  }

  assertOwnership(transaction.userId, userId, "transação");
  return transaction;
}

/**
 * Lista categorias exclusivamente do usuário autenticado.
 */
export async function listOwnedCategories(
  authenticatedUserId: string,
  where?: Omit<Prisma.CategoryWhereInput, "userId">,
) {
  return prismaClient.category.findMany({
    where: scopeToUser(authenticatedUserId, where),
    orderBy: { name: "asc" },
  });
}

/**
 * Lista transações exclusivamente do usuário autenticado.
 */
export async function listOwnedTransactions(
  authenticatedUserId: string,
  where?: Omit<Prisma.TransactionWhereInput, "userId">,
) {
  return prismaClient.transaction.findMany({
    where: scopeToUser(authenticatedUserId, where),
    include: { category: true },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });
}
