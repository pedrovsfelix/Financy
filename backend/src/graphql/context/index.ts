import type { ExpressContextFunctionArgument } from "@as-integrations/express5";
import { isTokenExpiredError, verifyJwt } from "../../utils/jwt.js";

export type AuthErrorReason =
  | "MISSING_TOKEN"
  | "MALFORMED_HEADER"
  | "EXPIRED_TOKEN"
  | "INVALID_TOKEN";

export type GraphqlContext = {
  user: string | undefined;
  userEmail: string | undefined;
  token: string | undefined;
  authError: AuthErrorReason | undefined;
  req: ExpressContextFunctionArgument["req"];
  res: ExpressContextFunctionArgument["res"];
};

const BEARER_PREFIX = "bearer ";

export const buildContext = async ({
  req,
  res,
}: ExpressContextFunctionArgument): Promise<GraphqlContext> => {
  const authHeader = req.headers.authorization;
  let user: string | undefined;
  let userEmail: string | undefined;
  let token: string | undefined;
  let authError: AuthErrorReason | undefined;

  if (!authHeader) {
    authError = "MISSING_TOKEN";
    return { user, userEmail, token, authError, req, res };
  }

  if (!authHeader.toLowerCase().startsWith(BEARER_PREFIX)) {
    authError = "MALFORMED_HEADER";
    return { user, userEmail, token, authError, req, res };
  }

  const rawToken = authHeader.slice(BEARER_PREFIX.length).trim();
  if (!rawToken) {
    authError = "MALFORMED_HEADER";
    return { user, userEmail, token, authError, req, res };
  }

  token = rawToken;

  try {
    const payload = verifyJwt(rawToken);
    user = payload.id;
    userEmail = payload.email;
  } catch (error) {
    authError = isTokenExpiredError(error) ? "EXPIRED_TOKEN" : "INVALID_TOKEN";
  }

  return { user, userEmail, token, authError, req, res };
};
