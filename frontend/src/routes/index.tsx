import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { FullPageLoader } from "@/components/FullPageLoader";
import { Layout } from "@/components/Layout";
import { PrivateRoute } from "@/components/PrivateRoute";
import { Login } from "@/pages/Auth/Login";
import { Signup } from "@/pages/Auth/Signup";
import { CategoriesPage } from "@/pages/Categories/CategoriesPage";
import { DashboardPage } from "@/pages/Dashboard/DashboardPage";
import { ProfilePage } from "@/pages/Profile/ProfilePage";
import { TransactionsPage } from "@/pages/Transactions/TransactionsPage";
import { useAuthStore } from "@/stores/auth.store";

function RootRoute() {
  const { isAuthenticated, isLoading, token } = useAuthStore();

  if (isLoading && token) {
    return <FullPageLoader />;
  }

  return isAuthenticated ? (
    <Layout>
      <DashboardPage />
    </Layout>
  ) : (
    <Login />
  );
}

function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading, token } = useAuthStore();

  if (isLoading && token) {
    return <FullPageLoader />;
  }

  return isAuthenticated ? <Navigate to="/" replace /> : <>{children}</>;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRoute />} />
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <Login />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <PublicOnlyRoute>
            <Signup />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <Signup />
          </PublicOnlyRoute>
        }
      />

      <Route element={<PrivateRoute />}>
        <Route element={<Layout />}>
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
