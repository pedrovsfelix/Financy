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
