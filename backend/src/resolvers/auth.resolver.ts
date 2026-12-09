import { Arg, Authorized, Mutation, Query, Resolver } from "type-graphql";
import {
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from "../dtos/input/auth.input.js";
import { LoginOutput, RegisterOutput } from "../dtos/output/auth.output.js";
import { CurrentUserId } from "../graphql/auth/auth-checker.js";
import { UserModel } from "../models/user.model.js";
import { AuthService } from "../services/auth.service.js";

@Resolver()
export class AuthResolver {
  private authService = new AuthService();

  @Query(() => String)
  health(): string {
    return "ok";
  }

  @Authorized()
  @Query(() => UserModel)
  async me(@CurrentUserId() userId: string): Promise<UserModel> {
    return this.authService.me(userId);
  }

  @Authorized()
  @Mutation(() => UserModel)
  async updateProfile(
    @Arg("data", () => UpdateProfileInput) data: UpdateProfileInput,
    @CurrentUserId() userId: string,
  ): Promise<UserModel> {
    return this.authService.updateProfile(userId, data);
  }

  @Mutation(() => LoginOutput)
  async login(
    @Arg("data", () => LoginInput) data: LoginInput,
  ): Promise<LoginOutput> {
    return this.authService.login(data);
  }

  @Mutation(() => RegisterOutput)
  async register(
    @Arg("data", () => RegisterInput) data: RegisterInput,
  ): Promise<RegisterOutput> {
    return this.authService.register(data);
  }
}
