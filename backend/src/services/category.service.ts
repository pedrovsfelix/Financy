import type { CreateCategoryInput } from "../dtos/input/category.input.js";
import { badUserInputError, conflictError } from "../graphql/errors.js";
import { prismaClient } from "../lib/prisma.js";
import type { CategoryModel } from "../models/category.model.js";
import {
  findOwnedCategoryOrThrow,
  listOwnedCategories,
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

    return category;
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
