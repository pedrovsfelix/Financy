import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function RegisterPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <Card className="w-full max-w-md border-gray-200 bg-white">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-brand-dark">
            Criar conta
          </CardTitle>
          <CardDescription className="text-gray-600">
            Comece a controlar suas finanças no Financy
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-sm text-gray-500 text-center">
            Estrutura inicial pronta para implementação da tela de Cadastro (FE-03).
          </p>
          <Button asChild variant="outline" className="w-full">
            <Link to="/">Voltar para Login</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
