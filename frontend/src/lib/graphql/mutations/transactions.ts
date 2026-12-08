import { gql } from "@apollo/client";

export const CREATE_TRANSACTION_MUTATION = gql`
  mutation CreateTransaction($data: CreateTransactionInput!) {
    createTransaction(data: $data) {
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
