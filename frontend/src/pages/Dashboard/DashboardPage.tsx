import { useAuthStore } from "@/stores/auth.store";

export function DashboardPage() {
  const user = useAuthStore((state) => state.user);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">
          Bem-vindo(a){user?.name ? `, ${user.name}` : ""}. Estrutura pronta para
          implementação dos cards de resumo, transações recentes e categorias
          (FE-09).
        </p>
      </div>
    </section>
  );
}
