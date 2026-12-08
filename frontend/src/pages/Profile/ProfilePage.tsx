import { useState } from "react";
import { Loader2, LogOut, Mail, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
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
import { useAuthStore } from "@/stores/auth.store";

function getUserInitials(name?: string | null): string {
  if (!name?.trim()) return "US";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ProfilePage() {
  const { user, logout } = useAuthStore();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();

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
    <div className="mx-auto flex max-w-[448px] flex-col items-center py-4">
      <Card className="w-full rounded-xl border-gray-200 bg-white p-2 shadow-none">
        <CardHeader className="items-center space-y-3 text-center">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="bg-gray-300 text-xl font-semibold text-gray-800">
              {getUserInitials(user?.name)}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <CardTitle className="text-xl font-bold text-gray-800">
              {user?.name ?? "Usuário"}
            </CardTitle>
            <CardDescription className="text-sm text-gray-600">
              {user?.email}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <FormInput
            label="Nome completo"
            value={user?.name ?? ""}
            leftIcon={<UserRound />}
            disabled
          />

          <FormInput
            label="E-mail"
            value={user?.email ?? ""}
            leftIcon={<Mail />}
            helperText="O e-mail não pode ser alterado"
            disabled
          />

          <Button
            type="button"
            variant="outline"
            disabled={isLoggingOut}
            className="mt-2 w-full text-danger hover:text-danger [&_svg]:text-danger"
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
        </CardContent>
      </Card>
    </div>
  );
}
