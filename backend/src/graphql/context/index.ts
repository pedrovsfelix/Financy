import type { ExpressContextFunctionArgument } from "@as-integrations/express5";
import { type JwtPayload, verifyJwt } from "../../utils/jwt.js";

export type GraphqlContext = {
  user: string | undefined;
  token: string | undefined;
  req: ExpressContextFunctionArgument["req"];
  res: ExpressContextFunctionArgument["res"];
};

export const buildContext = async ({
  req,
  res,
}: ExpressContextFunctionArgument): Promise<GraphqlContext> => {
  const authHeader = req.headers.authorization;
  let user: string | undefined;
  let token: string | undefined;

  if (authHeader?.startsWith("Bearer ")) {
    token = authHeader.substring("Bearer ".length).trim();
    try {
      const payload = verifyJwt(token) as JwtPayload;
      user = payload.id;
    } catch {
      // Token inválido ou expirado: mantém contexto não autenticado para rotas públicas
    }
  }

  return { user, token, req, res };
};
