import { GraphQLError } from "graphql";

export type GraphQLErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "BAD_USER_INPUT"
  | "CONFLICT";

export function createGraphQLError(
  message: string,
  code: GraphQLErrorCode,
): GraphQLError {
  return new GraphQLError(message, {
    extensions: { code },
  });
}

export function unauthenticatedError(
  message = "Autenticação obrigatória.",
): GraphQLError {
  return createGraphQLError(message, "UNAUTHENTICATED");
}

export function forbiddenError(
  message = "Você não tem permissão para acessar este recurso.",
): GraphQLError {
  return createGraphQLError(message, "FORBIDDEN");
}

export function notFoundError(
  message = "Recurso não encontrado.",
): GraphQLError {
  return createGraphQLError(message, "NOT_FOUND");
}

export function badUserInputError(message: string): GraphQLError {
  return createGraphQLError(message, "BAD_USER_INPUT");
}

export function conflictError(message: string): GraphQLError {
  return createGraphQLError(message, "CONFLICT");
}
