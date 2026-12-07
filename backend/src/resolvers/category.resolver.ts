import { Arg, Authorized, ID, Mutation, Resolver } from "type-graphql";
import {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../dtos/input/category.input.js";
import { CurrentUserId } from "../graphql/auth/auth-checker.js";
import { CategoryModel } from "../models/category.model.js";
import { CategoryService } from "../services/category.service.js";

@Resolver(() => CategoryModel)
export class CategoryResolver {
  private categoryService = new CategoryService();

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
}
