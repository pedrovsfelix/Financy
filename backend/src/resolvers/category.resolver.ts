import {
  Arg,
  Authorized,
  FieldResolver,
  Float,
  ID,
  Int,
  Mutation,
  Query,
  Resolver,
  Root,
} from "type-graphql";
import {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../dtos/input/category.input.js";
import { CurrentUserId } from "../graphql/auth/auth-checker.js";
import { prismaClient } from "../lib/prisma.js";
import { CategoryModel } from "../models/category.model.js";
import { CategoryService } from "../services/category.service.js";

@Resolver(() => CategoryModel)
export class CategoryResolver {
  private categoryService = new CategoryService();

  @Authorized()
  @Query(() => [CategoryModel])
  async categories(
    @CurrentUserId() userId: string,
  ): Promise<CategoryModel[]> {
    return this.categoryService.list(userId);
  }

  @Authorized()
  @Mutation(() => CategoryModel)
  async createCategory(
    @Arg("data", () => CreateCategoryInput) data: CreateCategoryInput,
    @CurrentUserId() userId: string,
  ): Promise<CategoryModel> {
    return this.categoryService.create(data, userId);
  }

  @Authorized()
  @Mutation(() => CategoryModel)
  async updateCategory(
    @Arg("id", () => ID) id: string,
    @Arg("data", () => UpdateCategoryInput) data: UpdateCategoryInput,
    @CurrentUserId() userId: string,
  ): Promise<CategoryModel> {
    return this.categoryService.update(id, data, userId);
  }

  @Authorized()
  @Mutation(() => Boolean)
  async deleteCategory(
    @Arg("id", () => ID) id: string,
    @CurrentUserId() userId: string,
  ): Promise<boolean> {
    return this.categoryService.delete(id, userId);
  }

  @FieldResolver(() => Int)
  async transactionCount(@Root() category: CategoryModel): Promise<number> {
    if (typeof category.transactionCount === "number") {
      return category.transactionCount;
    }

    return prismaClient.transaction.count({
      where: {
        categoryId: category.id,
        userId: category.userId,
      },
    });
  }

  @FieldResolver(() => Float)
  async totalAmount(@Root() category: CategoryModel): Promise<number> {
    if (typeof category.totalAmount === "number") {
      return category.totalAmount;
    }

    const result = await prismaClient.transaction.aggregate({
      where: {
        categoryId: category.id,
        userId: category.userId,
      },
      _sum: {
        amount: true,
      },
    });

    return Number((result._sum.amount ?? 0).toFixed(2));
  }
}
