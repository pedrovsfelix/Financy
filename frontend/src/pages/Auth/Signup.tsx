import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  Mail,
  UserRound,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import logo from "@/assets/Logo.svg";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormInput } from "@/components/ui/form-input";
import { getGraphQLErrorMessage } from "@/lib/graphql/errors";
import { useAuthStore } from "@/stores/auth.store";

const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe seu nome completo (mínimo de 2 caracteres)."),
  email: z
    .string()
    .trim()
    .min(1, "Informe seu e-mail.")
    .email("Informe um e-mail válido."),
  password: z.string().min(8, "A senha deve ter no mínimo 8 caracteres."),
});

type SignupFormValues = z.infer<typeof signupSchema>;

export function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const signup = useAuthStore((state) => state.signup);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: SignupFormValues) => {
    try {
      await signup(values);
      toast.success("Cadastro realizado com sucesso!");
      navigate("/", { replace: true });
    } catch (error) {
      toast.error(
        getGraphQLErrorMessage(
          error,
          "Erro ao realizar o cadastro. Tente novamente.",
        ),
      );
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-gray-100 px-4 py-12">
      <img src={logo} alt="Financy" className="h-8 w-auto" />

      <Card className="w-full max-w-[448px] rounded-xl border-gray-200 bg-white p-2 shadow-none">
        <CardHeader className="items-center space-y-1 text-center">
          <CardTitle className="text-xl font-bold text-gray-800">
            Criar conta
          </CardTitle>
          <CardDescription className="text-sm text-gray-600">
            Comece a controlar suas finanças ainda hoje
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-4"
          >
            <FormInput
              label="Nome completo"
              type="text"
              placeholder="Seu nome completo"
              autoComplete="name"
              leftIcon={<UserRound />}
              error={errors.name?.message}
              disabled={isSubmitting}
              {...register("name")}
            />

            <FormInput
              label="E-mail"
              type="email"
              placeholder="mail@exemplo.com"
              autoComplete="email"
              leftIcon={<Mail />}
              error={errors.email?.message}
              disabled={isSubmitting}
              {...register("email")}
            />

            <FormInput
              label="Senha"
              type={showPassword ? "text" : "password"}
              placeholder="Digite sua senha"
              autoComplete="new-password"
              leftIcon={<Lock />}
              helperText="A senha deve ter no mínimo 8 caracteres"
              error={errors.password?.message}
              disabled={isSubmitting}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  className="text-gray-500 transition-colors hover:text-gray-800 focus-visible:outline-none"
                >
                  {showPassword ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </button>
              }
              {...register("password")}
            />

            <Button
              type="submit"
              variant="solid"
              className="mt-2 w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Cadastrando...
                </>
              ) : (
                "Cadastrar"
              )}
            </Button>
          </form>

          <div className="relative flex items-center justify-center">
            <span className="w-full border-t border-gray-300" />
            <span className="bg-white px-3 text-sm text-gray-500">ou</span>
            <span className="w-full border-t border-gray-300" />
          </div>

          <div className="space-y-3 text-center">
            <p className="text-sm text-gray-600">Já tem uma conta?</p>
            <Button variant="outline" className="w-full" asChild>
              <Link to="/">
                <LogIn />
                Fazer login
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
