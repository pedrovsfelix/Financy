import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../dtos/input/category.input.js";
import type { Prisma } from "../generated/prisma/client.js";
import { badUserInputError, conflictError } from "../graphql/errors.js";
import { prismaClient } from "../lib/prisma.js";
import type { CategoryModel } from "../models/category.model.js";
import {
  findOwnedCategoryOrThrow,
  listOwnedCategories,
  scopeToUser,
} from "./authorization.service.js";

function normalizeOptionalText(
  value: string | null | undefined,
): string | null {
  if (value === undefined || value === null) {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export class CategoryService {
  async list(authenticatedUserId: string): Promise<CategoryModel[]> {
    const categories = await listOwnedCategories(authenticatedUserId);
    if (categories.length === 0) {
      return [];
    }

    const categoryIds = categories.map((category) => category.id);
    const aggregates = await prismaClient.transaction.groupBy({
      by: ["categoryId"],
      where: scopeToUser(authenticatedUserId, {
        categoryId: { in: categoryIds },
      }),
      _count: {
        _all: true,
      },
      _sum: {
        amount: true,
      },
    });

    const statsByCategoryId = new Map<
      string,
      { transactionCount: number; totalAmount: number }
    >();

    for (const row of aggregates) {
      if (!row.categoryId) continue;
      statsByCategoryId.set(row.categoryId, {
        transactionCount: row._count._all,
        totalAmount: Number((row._sum.amount ?? 0).toFixed(2)),
      });
    }

    return categories.map((category) => {
      const stats = statsByCategoryId.get(category.id);
      return {
        ...category,
        transactionCount: stats?.transactionCount ?? 0,
        totalAmount: stats?.totalAmount ?? 0,
      };
    });
  }

  async create(
    data: CreateCategoryInput,
    authenticatedUserId: string,
  ): Promise<CategoryModel> {
    const name = data.name.trim();
    if (!name) {
      throw badUserInputError("O nome da categoria é obrigatório.");
    }

    const existingCategories = await listOwnedCategories(authenticatedUserId);
    const normalizedName = name.toLocaleLowerCase("pt-BR");
    const isDuplicate = existingCategories.some(
      (category) => category.name.toLocaleLowerCase("pt-BR") === normalizedName,
    );

    if (isDuplicate) {
      throw conflictError("Já existe uma categoria com este nome.");
    }

    const category = await prismaClient.category.create({
      data: {
        name,
        description: normalizeOptionalText(data.description),
        icon: normalizeOptionalText(data.icon),
        color: normalizeOptionalText(data.color),
        userId: authenticatedUserId,
      },
    });

    return {
      ...category,
      transactionCount: 0,
      totalAmount: 0,
    };
  }

  async update(
    id: string,
    data: UpdateCategoryInput,
    authenticatedUserId: string,
  ): Promise<CategoryModel> {
    const categoryId = id.trim();
    if (!categoryId) {
      throw badUserInputError("O identificador da categoria é obrigatório.");
    }

    const existingCategory = await findOwnedCategoryOrThrow(
      categoryId,
      authenticatedUserId,
    );

    const updateData: Prisma.CategoryUncheckedUpdateInput = {};

    if (data.name !== undefined) {
      if (data.name === null) {
        throw badUserInputError("O nome da categoria não pode ser nulo.");
      }

      const name = data.name.trim();
      if (!name) {
        throw badUserInputError("O nome da categoria é obrigatório.");
      }

      const existingCategories = await listOwnedCategories(authenticatedUserId);
      const normalizedName = name.toLocaleLowerCase("pt-BR");
      const isDuplicate = existingCategories.some(
        (category) =>
          category.id !== existingCategory.id &&
          category.name.toLocaleLowerCase("pt-BR") === normalizedName,
      );

      if (isDuplicate) {
        throw conflictError("Já existe uma categoria com este nome.");
      }

      updateData.name = name;
    }

    if (data.description !== undefined) {
      updateData.description = normalizeOptionalText(data.description);
    }

    if (data.icon !== undefined) {
      updateData.icon = normalizeOptionalText(data.icon);
    }

    if (data.color !== undefined) {
      updateData.color = normalizeOptionalText(data.color);
    }

    const updatedCategory = await prismaClient.category.update({
      where: {
        id: existingCategory.id,
      },
      data: updateData,
    });

    return updatedCategory;
  }

  async delete(id: string, authenticatedUserId: string): Promise<boolean> {
    const categoryId = id.trim();
    if (!categoryId) {
      throw badUserInputError("O identificador da categoria é obrigatório.");
    }

    const existingCategory = await findOwnedCategoryOrThrow(
      categoryId,
      authenticatedUserId,
    );

    await prismaClient.$transaction([
      prismaClient.transaction.updateMany({
        where: {
          categoryId: existingCategory.id,
          userId: authenticatedUserId,
        },
        data: {
          categoryId: null,
        },
      }),
      prismaClient.category.delete({
        where: {
          id: existingCategory.id,
        },
      }),
    ]);

    return true;
  }
}
