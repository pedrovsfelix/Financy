import { Link, useLocation } from "react-router-dom";
import logo from "@/assets/Logo.svg";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";

const NAV_ITEMS = [
  { label: "Dashboard", to: "/" },
  { label: "Transações", to: "/transactions" },
  { label: "Categorias", to: "/categories" },
] as const;

function getUserInitials(name?: string | null): string {
  if (!name?.trim()) return "US";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Header() {
  const { user, isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return null;
  }

  return (
    <header className="w-full border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-[69px] w-full max-w-7xl items-center justify-between px-6 md:px-12">
        <Link to="/" className="flex shrink-0 items-center" aria-label="Financy">
          <img src={logo} alt="Financy" className="h-6 w-auto" />
        </Link>

        <nav aria-label="Navegação principal" className="flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "text-sm leading-5 transition-colors",
                  isActive
                    ? "font-semibold text-brand-base"
                    : "font-normal text-gray-600 hover:text-gray-800",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          to="/profile"
          aria-label="Acessar perfil"
          title={user?.name ?? "Perfil"}
          className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-base/30"
        >
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-gray-300 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-200">
              {getUserInitials(user?.name)}
            </AvatarFallback>
          </Avatar>
        </Link>
      </div>
    </header>
  );
}
