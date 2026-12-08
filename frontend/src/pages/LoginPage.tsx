import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <Card className="w-full max-w-md border-gray-200 bg-white">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-brand-dark">
            Financy
          </CardTitle>
          <CardDescription className="text-gray-600">
            Faça login para acessar sua conta
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-sm text-gray-500 text-center">
            Estrutura inicial pronta para implementação da tela de Login (FE-03).
          </p>
          <Button asChild className="w-full bg-brand-base hover:bg-brand-dark">
            <Link to="/register">Criar conta</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
