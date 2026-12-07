export {
  authChecker,
  CurrentUserId,
  requireAuthenticatedUser,
} from "./auth-checker.js";
export {
  assertCategoryOwnershipIfProvided,
  assertOwnership,
  findOwnedCategoryOrThrow,
  findOwnedTransactionOrThrow,
  listOwnedCategories,
  listOwnedTransactions,
  scopeToUser,
} from "../../services/authorization.service.js";
export {
  badUserInputError,
  conflictError,
  createGraphQLError,
  forbiddenError,
  type GraphQLErrorCode,
  notFoundError,
  unauthenticatedError,
} from "../errors.js";
