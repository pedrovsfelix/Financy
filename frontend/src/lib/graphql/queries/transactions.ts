import { gql } from "@apollo/client";

export const TRANSACTIONS_QUERY = gql`
  query Transactions($filters: TransactionFilterInput) {
    transactions(filters: $filters) {
      id
      description
      amount
      type
      date
      categoryId
      userId
      createdAt
      updatedAt
      category {
        id
        name
        description
        icon
        color
        userId
        transactionCount
        totalAmount
        createdAt
        updatedAt
      }
    }
  }
`;
