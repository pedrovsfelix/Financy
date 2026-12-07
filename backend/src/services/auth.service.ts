import { GraphQLError } from "graphql";
import type { LoginInput, RegisterInput } from "../dtos/input/auth.input.js";
import { prismaClient } from "../lib/prisma.js";
import type { UserModel } from "../models/user.model.js";
import { comparePassword, hashPassword } from "../utils/hash.js";
import { signJwt } from "../utils/jwt.js";

export class AuthService {
  async login(data: LoginInput) {
    const email = data.email.trim().toLowerCase();

    const existingUser = await prismaClient.user.findUnique({
      where: { email },
    });

    if (!existingUser) {
      throw new GraphQLError("E-mail ou senha inválidos.", {
        extensions: { code: "UNAUTHENTICATED" },
      });
    }

    const isPasswordValid = await comparePassword(
      data.password,
      existingUser.password,
    );

    if (!isPasswordValid) {
      throw new GraphQLError("E-mail ou senha inválidos.", {
        extensions: { code: "UNAUTHENTICATED" },
      });
    }

    return this.generateTokens(this.toPublicUser(existingUser));
  }

  async register(data: RegisterInput) {
    const name = data.name.trim();
    const email = data.email.trim().toLowerCase();

    if (!name) {
      throw new GraphQLError("Nome é obrigatório.", {
        extensions: { code: "BAD_USER_INPUT" },
      });
    }

    if (!email || !email.includes("@")) {
      throw new GraphQLError("E-mail inválido.", {
        extensions: { code: "BAD_USER_INPUT" },
      });
    }

    if (data.password.length < 6) {
      throw new GraphQLError("A senha deve ter pelo menos 6 caracteres.", {
        extensions: { code: "BAD_USER_INPUT" },
      });
    }

    const existingUser = await prismaClient.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new GraphQLError("E-mail já cadastrado.", {
        extensions: { code: "CONFLICT" },
      });
    }

    const hashedPassword = await hashPassword(data.password);

    const user = await prismaClient.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });

    return this.generateTokens(this.toPublicUser(user));
  }

  async me(userId: string): Promise<UserModel> {
    const user = await prismaClient.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new GraphQLError("Usuário não encontrado.", {
        extensions: { code: "UNAUTHENTICATED" },
      });
    }

    return this.toPublicUser(user);
  }

  private toPublicUser(user: {
    id: string;
    name: string;
    email: string;
    createdAt: Date;
    updatedAt: Date;
  }): UserModel {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private generateTokens(user: UserModel) {
    const token = signJwt({ id: user.id, email: user.email }, "15m");
    const refreshToken = signJwt({ id: user.id, email: user.email }, "1d");
    return { token, refreshToken, user };
  }
}
