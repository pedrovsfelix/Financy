import type { CreateTransactionInput } from "../dtos/input/transaction.input.js";
import { badUserInputError } from "../graphql/errors.js";
import { prismaClient } from "../lib/prisma.js";
import {
  type TransactionModel,
  TransactionType,
} from "../models/transaction.model.js";
import {
  assertCategoryOwnershipIfProvided,
  findOwnedTransactionOrThrow,
} from "./authorization.service.js";

const VALID_TRANSACTION_TYPES = new Set<string>(Object.values(TransactionType));

export class TransactionService {
  async create(
    data: CreateTransactionInput,
    authenticatedUserId: string,
  ): Promise<TransactionModel> {
    const description = data.description.trim();

    if (!description) {
      throw badUserInputError("A descrição da transação é obrigatória.");
    }

    if (typeof data.amount !== "number" || !Number.isFinite(data.amount) || data.amount <= 0) {
      throw badUserInputError(
        "O valor da transação deve ser um número maior que zero.",
      );
    }

    if (!VALID_TRANSACTION_TYPES.has(data.type)) {
      throw badUserInputError(
        "Tipo de transação inválido. Use INCOME ou EXPENSE.",
      );
    }

    const parsedDate =
      data.date instanceof Date ? data.date : new Date(data.date);
    if (Number.isNaN(parsedDate.getTime())) {
      throw badUserInputError("A data informada para a transação é inválida.");
    }

    let normalizedCategoryId: string | null = null;
    if (data.categoryId !== undefined && data.categoryId !== null) {
      const trimmedCategoryId = data.categoryId.trim();
      if (!trimmedCategoryId) {
        throw badUserInputError("O identificador da categoria é inválido.");
      }

      await assertCategoryOwnershipIfProvided(
        trimmedCategoryId,
        authenticatedUserId,
      );
      normalizedCategoryId = trimmedCategoryId;
    }

    const transaction = await prismaClient.transaction.create({
      data: {
        description,
        amount: data.amount,
        type: data.type,
        date: parsedDate,
        categoryId: normalizedCategoryId,
        userId: authenticatedUserId,
      },
      include: {
        category: true,
      },
    });

    return transaction;
  }

  async delete(id: string, authenticatedUserId: string): Promise<boolean> {
    const transactionId = id.trim();
    if (!transactionId) {
      throw badUserInputError("O identificador da transação é obrigatório.");
    }

    const existingTransaction = await findOwnedTransactionOrThrow(
      transactionId,
      authenticatedUserId,
    );

    await prismaClient.transaction.delete({
      where: {
        id: existingTransaction.id,
      },
    });

    return true;
  }
}
