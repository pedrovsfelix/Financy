import type {
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from "../dtos/input/auth.input.js";
import {
  badUserInputError,
  conflictError,
  unauthenticatedError,
} from "../graphql/errors.js";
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
      throw unauthenticatedError("E-mail ou senha inválidos.");
    }

    const isPasswordValid = await comparePassword(
      data.password,
      existingUser.password,
    );

    if (!isPasswordValid) {
      throw unauthenticatedError("E-mail ou senha inválidos.");
    }

    return this.generateTokens(this.toPublicUser(existingUser));
  }

  async register(data: RegisterInput) {
    const name = data.name.trim();
    const email = data.email.trim().toLowerCase();

    if (!name) {
      throw badUserInputError("Nome é obrigatório.");
    }

    if (!email || !email.includes("@")) {
      throw badUserInputError("E-mail inválido.");
    }

    if (data.password.length < 6) {
      throw badUserInputError("A senha deve ter pelo menos 6 caracteres.");
    }

    const existingUser = await prismaClient.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw conflictError("E-mail já cadastrado.");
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
      throw unauthenticatedError("Usuário não encontrado.");
    }

    return this.toPublicUser(user);
  }

  async updateProfile(
    userId: string,
    data: UpdateProfileInput,
  ): Promise<UserModel> {
    const name = data.name.trim();

    if (name.length < 2) {
      throw badUserInputError(
        "Informe seu nome completo (mínimo de 2 caracteres).",
      );
    }

    if (name.length > 100) {
      throw badUserInputError("O nome deve ter no máximo 100 caracteres.");
    }

    const existingUser = await prismaClient.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      throw unauthenticatedError("Usuário não encontrado.");
    }

    const updatedUser = await prismaClient.user.update({
      where: { id: userId },
      data: { name },
    });

    return this.toPublicUser(updatedUser);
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
