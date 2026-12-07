import type {
  CreateTransactionInput,
  TransactionFilterInput,
  UpdateTransactionInput,
} from "../dtos/input/transaction.input.js";
import type { Prisma } from "../generated/prisma/client.js";
import { badUserInputError } from "../graphql/errors.js";
import { prismaClient } from "../lib/prisma.js";
import {
  type TransactionModel,
  TransactionType,
} from "../models/transaction.model.js";
import {
  assertCategoryOwnershipIfProvided,
  findOwnedTransactionOrThrow,
  listOwnedTransactions,
} from "./authorization.service.js";

const VALID_TRANSACTION_TYPES = new Set<string>(Object.values(TransactionType));

export class TransactionService {
  async list(
    authenticatedUserId: string,
    filters?: TransactionFilterInput | null,
  ): Promise<TransactionModel[]> {
    const where: Omit<Prisma.TransactionWhereInput, "userId"> = {};

    if (filters?.type !== undefined && filters.type !== null) {
      if (!VALID_TRANSACTION_TYPES.has(filters.type)) {
        throw badUserInputError(
          "Tipo de transação inválido. Use INCOME ou EXPENSE.",
        );
      }
      where.type = filters.type;
    }

    if (filters?.categoryId !== undefined && filters.categoryId !== null) {
      const categoryId = filters.categoryId.trim();
      if (!categoryId) {
        throw badUserInputError("O identificador da categoria é inválido.");
      }
      where.categoryId = categoryId;
    }

    let parsedStartDate: Date | undefined;
    let parsedEndDate: Date | undefined;

    if (filters?.startDate !== undefined && filters.startDate !== null) {
      parsedStartDate =
        filters.startDate instanceof Date
          ? filters.startDate
          : new Date(filters.startDate);
      if (Number.isNaN(parsedStartDate.getTime())) {
        throw badUserInputError("Data inicial do filtro inválida.");
      }
    }

    if (filters?.endDate !== undefined && filters.endDate !== null) {
      parsedEndDate =
        filters.endDate instanceof Date
          ? filters.endDate
          : new Date(filters.endDate);
      if (Number.isNaN(parsedEndDate.getTime())) {
        throw badUserInputError("Data final do filtro inválida.");
      }
    }

    if (parsedStartDate && parsedEndDate && parsedStartDate > parsedEndDate) {
      throw badUserInputError(
        "A data inicial do filtro não pode ser maior que a data final.",
      );
    }

    if (parsedStartDate || parsedEndDate) {
      where.date = {
        ...(parsedStartDate ? { gte: parsedStartDate } : {}),
        ...(parsedEndDate ? { lte: parsedEndDate } : {}),
      };
    }

    const transactions = await listOwnedTransactions(
      authenticatedUserId,
      where,
    );

    const search = filters?.search?.trim();
    if (search) {
      const normalizedSearch = search.toLocaleLowerCase("pt-BR");
      return transactions.filter((transaction) =>
        transaction.description
          .toLocaleLowerCase("pt-BR")
          .includes(normalizedSearch),
      );
    }

    return transactions;
  }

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

  async update(
    id: string,
    data: UpdateTransactionInput,
    authenticatedUserId: string,
  ): Promise<TransactionModel> {
    const transactionId = id.trim();
    if (!transactionId) {
      throw badUserInputError("O identificador da transação é obrigatório.");
    }

    const existingTransaction = await findOwnedTransactionOrThrow(
      transactionId,
      authenticatedUserId,
    );

    const updateData: Prisma.TransactionUncheckedUpdateInput = {};

    if (data.description !== undefined) {
      if (data.description === null) {
        throw badUserInputError("A descrição da transação não pode ser nula.");
      }
      const description = data.description.trim();
      if (!description) {
        throw badUserInputError("A descrição da transação é obrigatória.");
      }
      updateData.description = description;
    }

    if (data.amount !== undefined) {
      if (
        data.amount === null ||
        typeof data.amount !== "number" ||
        !Number.isFinite(data.amount) ||
        data.amount <= 0
      ) {
        throw badUserInputError(
          "O valor da transação deve ser um número maior que zero.",
        );
      }
      updateData.amount = data.amount;
    }

    if (data.type !== undefined) {
      if (data.type === null || !VALID_TRANSACTION_TYPES.has(data.type)) {
        throw badUserInputError(
          "Tipo de transação inválido. Use INCOME ou EXPENSE.",
        );
      }
      updateData.type = data.type;
    }

    if (data.date !== undefined) {
      if (data.date === null) {
        throw badUserInputError("A data da transação não pode ser nula.");
      }
      const parsedDate =
        data.date instanceof Date ? data.date : new Date(data.date);
      if (Number.isNaN(parsedDate.getTime())) {
        throw badUserInputError(
          "A data informada para a transação é inválida.",
        );
      }
      updateData.date = parsedDate;
    }

    if (data.categoryId !== undefined) {
      if (data.categoryId === null) {
        updateData.categoryId = null;
      } else {
        const trimmedCategoryId = data.categoryId.trim();
        if (!trimmedCategoryId) {
          throw badUserInputError("O identificador da categoria é inválido.");
        }
        await assertCategoryOwnershipIfProvided(
          trimmedCategoryId,
          authenticatedUserId,
        );
        updateData.categoryId = trimmedCategoryId;
      }
    }

    const updatedTransaction = await prismaClient.transaction.update({
      where: {
        id: existingTransaction.id,
      },
      data: updateData,
      include: {
        category: true,
      },
    });

    return updatedTransaction;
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
