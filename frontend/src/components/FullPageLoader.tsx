import { Loader2 } from "lucide-react";
import logo from "@/assets/Logo.svg";

export function FullPageLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-100 px-4">
      <img src={logo} alt="Financy" className="h-8 w-auto" />
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Loader2 className="h-4 w-4 animate-spin text-brand-base" />
        <span>Verificando sessão...</span>
      </div>
    </div>
  );
}
