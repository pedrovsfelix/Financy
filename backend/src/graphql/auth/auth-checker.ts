import { type AuthChecker, createParameterDecorator } from "type-graphql";
import { prismaClient } from "../../lib/prisma.js";
import type { AuthErrorReason, GraphqlContext } from "../context/index.js";
import { unauthenticatedError } from "../errors.js";

function getUnauthenticatedMessage(reason?: AuthErrorReason): string {
  switch (reason) {
    case "EXPIRED_TOKEN":
      return "Token de autenticação expirado.";
    case "INVALID_TOKEN":
      return "Token de autenticação inválido.";
    case "MALFORMED_HEADER":
      return "Header Authorization inválido. Use o formato 'Bearer <token>'.";
    case "MISSING_TOKEN":
    default:
      return "Autenticação obrigatória.";
  }
}

/**
 * Guard síncrono reutilizável para obter o userId exclusivamente do contexto JWT.
 * Rejeita requisições sem usuário autenticado com erro GraphQL UNAUTHENTICATED.
 */
export function requireAuthenticatedUser(ctx: GraphqlContext): string {
  if (!ctx.user) {
    throw unauthenticatedError(getUnauthenticatedMessage(ctx.authError));
  }
  return ctx.user;
}

/**
 * AuthChecker global do TypeGraphQL (utilizado pelo decorator @Authorized()).
 * Além de validar o contexto JWT, confirma que o usuário ainda existe no banco.
 */
export const authChecker: AuthChecker<GraphqlContext> = async ({
  context,
}) => {
  const userId = requireAuthenticatedUser(context);

  const existingUser = await prismaClient.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });

  if (!existingUser) {
    throw unauthenticatedError("Usuário autenticado não encontrado.");
  }

  return true;
};

/**
 * Decorator de parâmetro para injetar o userId autenticado diretamente nos resolvers.
 * Garante que o identificador do dono venha exclusivamente do contexto JWT (nunca do cliente).
 */
export function CurrentUserId() {
  return createParameterDecorator<GraphqlContext>(({ context }) =>
    requireAuthenticatedUser(context),
  );
}
