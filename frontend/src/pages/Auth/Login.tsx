import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, Lock, Mail, UserPlus } from "lucide-react";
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

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Informe seu e-mail.")
    .email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe sua senha."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await login(values);
      toast.success("Login realizado com sucesso!");
      navigate("/", { replace: true });
    } catch (error) {
      toast.error(
        getGraphQLErrorMessage(
          error,
          "Falha ao realizar o login. Tente novamente.",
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
            Fazer login
          </CardTitle>
          <CardDescription className="text-sm text-gray-600">
            Entre na sua conta para continuar
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-4"
          >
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
              autoComplete="current-password"
              leftIcon={<Lock />}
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
                  Entrando...
                </>
              ) : (
                "Entrar"
              )}
            </Button>
          </form>

          <div className="relative flex items-center justify-center">
            <span className="w-full border-t border-gray-300" />
            <span className="bg-white px-3 text-sm text-gray-500">ou</span>
            <span className="w-full border-t border-gray-300" />
          </div>

          <div className="space-y-3 text-center">
            <p className="text-sm text-gray-600">Ainda não tem uma conta?</p>
            <Button variant="outline" className="w-full" asChild>
              <Link to="/signup">
                <UserPlus />
                Criar conta
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
