import { GraphQLError } from "graphql";
import { Arg, Ctx, Mutation, Query, Resolver } from "type-graphql";
import { LoginInput, RegisterInput } from "../dtos/input/auth.input.js";
import { LoginOutput, RegisterOutput } from "../dtos/output/auth.output.js";
import type { GraphqlContext } from "../graphql/context/index.js";
import { UserModel } from "../models/user.model.js";
import { AuthService } from "../services/auth.service.js";

@Resolver()
export class AuthResolver {
  private authService = new AuthService();

  @Query(() => String)
  health(): string {
    return "ok";
  }

  @Query(() => UserModel)
  async me(@Ctx() ctx: GraphqlContext): Promise<UserModel> {
    if (!ctx.user) {
      throw new GraphQLError("Autenticação obrigatória.", {
        extensions: { code: "UNAUTHENTICATED" },
      });
    }
    return this.authService.me(ctx.user);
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
