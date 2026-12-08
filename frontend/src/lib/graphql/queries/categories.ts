import { gql } from "@apollo/client";

export const CATEGORIES_QUERY = gql`
  query Categories {
    categories {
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
`;
