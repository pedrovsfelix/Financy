import { useEffect } from "react";
import { ApolloProvider } from "@apollo/client/react";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { apolloClient } from "@/lib/graphql/apollo";
import { AppRoutes } from "@/routes";
import { useAuthStore } from "@/stores/auth.store";

function SessionInitializer() {
  const validateSession = useAuthStore((state) => state.validateSession);

  useEffect(() => {
    void validateSession();
  }, [validateSession]);

  return null;
}

export function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <BrowserRouter>
        <SessionInitializer />
        <AppRoutes />
        <Toaster richColors position="top-right" />
      </BrowserRouter>
    </ApolloProvider>
  );
}

export default App;
