import { Arg, Authorized, Mutation, Resolver } from "type-graphql";
import { CreateTransactionInput } from "../dtos/input/transaction.input.js";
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
}
