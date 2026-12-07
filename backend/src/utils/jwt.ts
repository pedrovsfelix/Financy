import jwt from "jsonwebtoken";
import type { Secret, SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";

export type JwtPayload = {
  id: string;
  email: string;
};

export const signJwt = (
  payload: JwtPayload,
  expiresIn?: SignOptions["expiresIn"],
): string => {
  const secret: Secret = env.JWT_SECRET;
  const options: SignOptions = {};
  if (expiresIn) {
    options.expiresIn = expiresIn;
  }
  return jwt.sign(payload, secret, options);
};

export const verifyJwt = (token: string): JwtPayload => {
  const secret: Secret = env.JWT_SECRET;
  return jwt.verify(token, secret) as JwtPayload;
};
