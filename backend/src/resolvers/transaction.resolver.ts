import { Arg, Authorized, ID, Mutation, Resolver } from "type-graphql";
import {
  CreateTransactionInput,
  UpdateTransactionInput,
} from "../dtos/input/transaction.input.js";
import { CurrentUserId } from "../graphql/auth/auth-checker.js";
import { TransactionModel } from "../models/transaction.model.js";
import { TransactionService } from "../services/transaction.service.js";

@Resolver(() => TransactionModel)
export class TransactionResolver {
  private transactionService = new TransactionService();

  @Authorized()
  @Mutation(() => TransactionModel)
  async createTransaction(
    @Arg("data", () => CreateTransactionInput) data: CreateTransactionInput,
    @CurrentUserId() userId: string,
  ): Promise<TransactionModel> {
    return this.transactionService.create(data, userId);
  }

  @Authorized()
  @Mutation(() => TransactionModel)
  async updateTransaction(
    @Arg("id", () => ID) id: string,
    @Arg("data", () => UpdateTransactionInput) data: UpdateTransactionInput,
    @CurrentUserId() userId: string,
  ): Promise<TransactionModel> {
    return this.transactionService.update(id, data, userId);
  }

  @Authorized()
  @Mutation(() => Boolean)
  async deleteTransaction(
    @Arg("id", () => ID) id: string,
    @CurrentUserId() userId: string,
  ): Promise<boolean> {
    return this.transactionService.delete(id, userId);
  }
}
