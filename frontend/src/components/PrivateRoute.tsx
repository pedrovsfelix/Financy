import { Navigate, Outlet } from "react-router-dom";
import { FullPageLoader } from "@/components/FullPageLoader";
import { useAuthStore } from "@/stores/auth.store";

export function PrivateRoute() {
  const { isAuthenticated, isLoading, token } = useAuthStore();

  if (isLoading && token) {
    return <FullPageLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
