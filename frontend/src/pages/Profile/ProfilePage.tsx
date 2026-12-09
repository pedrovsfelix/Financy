import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, LogOut, Mail, UserRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe seu nome completo (mínimo de 2 caracteres).")
    .max(100, "O nome deve ter no máximo 100 caracteres."),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

function getUserInitials(name?: string | null): string {
  if (!name?.trim()) return "US";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ProfilePage() {
  const { user, updateProfile, logout } = useAuthStore();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? "",
    },
  });

  useEffect(() => {
    reset({ name: user?.name ?? "" });
  }, [user?.name, reset]);

  const currentName = watch("name");
  const hasChanges = currentName.trim() !== (user?.name ?? "").trim();

  const onSubmit = async (values: ProfileFormValues) => {
    try {
      const updatedUser = await updateProfile({ name: values.name });
      reset({ name: updatedUser.name });
      toast.success("Perfil atualizado com sucesso!");
    } catch (error) {
      toast.error(
        getGraphQLErrorMessage(
          error,
          "Não foi possível salvar as alterações. Tente novamente.",
        ),
      );
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      toast.success("Sessão encerrada com sucesso.");
      navigate("/", { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-[448px] flex-col items-center py-6">
      <Card className="w-full rounded-xl border-gray-200 bg-white p-2 shadow-none">
        <CardHeader className="items-center space-y-4 pb-6 text-center">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="bg-gray-300 text-xl font-medium text-gray-800">
              {getUserInitials(user?.name)}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <CardTitle className="text-xl font-bold leading-7 text-gray-800">
              {user?.name ?? "Usuário"}
            </CardTitle>
            <CardDescription className="text-sm text-gray-500">
              {user?.email}
            </CardDescription>
          </div>
        </CardHeader>

        <div className="mx-6 mb-6 border-t border-gray-200" />

        <CardContent className="space-y-4">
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
              disabled={isSubmitting || isLoggingOut}
              {...register("name")}
            />

            <FormInput
              label="E-mail"
              type="email"
              value={user?.email ?? ""}
              leftIcon={<Mail />}
              helperText="O e-mail não pode ser alterado"
              disabled
            />

            <div className="space-y-3 pt-2">
              <Button
                type="submit"
                variant="solid"
                className="w-full"
                disabled={isSubmitting || isLoggingOut || !hasChanges}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  "Salvar alterações"
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting || isLoggingOut}
                className="w-full text-gray-700 [&_svg]:text-danger"
                onClick={handleLogout}
              >
                {isLoggingOut ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saindo...
                  </>
                ) : (
                  <>
                    <LogOut />
                    Sair da conta
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
