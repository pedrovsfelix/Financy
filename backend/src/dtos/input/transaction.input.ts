import { Field, Float, GraphQLISODateTime, ID, InputType } from "type-graphql";
import { TransactionType } from "../../models/transaction.model.js";

@InputType()
export class CreateTransactionInput {
  @Field(() => String)
  description!: string;

  @Field(() => Float)
  amount!: number;

  @Field(() => TransactionType)
  type!: TransactionType;

  @Field(() => GraphQLISODateTime)
  date!: Date;

  @Field(() => ID, { nullable: true })
  categoryId?: string | null;
}

@InputType()
export class UpdateTransactionInput {
  @Field(() => String, { nullable: true })
  description?: string | null;

  @Field(() => Float, { nullable: true })
  amount?: number | null;

  @Field(() => TransactionType, { nullable: true })
  type?: TransactionType | null;

  @Field(() => GraphQLISODateTime, { nullable: true })
  date?: Date | null;

  @Field(() => ID, { nullable: true })
  categoryId?: string | null;
}

@InputType()
export class TransactionFilterInput {
  @Field(() => String, { nullable: true })
  search?: string | null;

  @Field(() => TransactionType, { nullable: true })
  type?: TransactionType | null;

  @Field(() => ID, { nullable: true })
  categoryId?: string | null;

  @Field(() => GraphQLISODateTime, { nullable: true })
  startDate?: Date | null;

  @Field(() => GraphQLISODateTime, { nullable: true })
  endDate?: Date | null;
}
