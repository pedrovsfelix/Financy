import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
} from "@apollo/client";
import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { SetContextLink } from "@apollo/client/link/context";
import { ErrorLink } from "@apollo/client/link/error";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/auth.store";

const backendUrl = import.meta.env.VITE_BACKEND_URL?.trim();

if (!backendUrl) {
  throw new Error(
    "Variável de ambiente VITE_BACKEND_URL não configurada. Verifique frontend/.env (baseado em .env.example).",
  );
}

const PUBLIC_AUTH_OPERATIONS = new Set(["Login", "Register"]);
let isHandlingSessionExpiry = false;

const errorLink = new ErrorLink(({ error, operation }) => {
  const operationName = operation.operationName ?? "";
  if (PUBLIC_AUTH_OPERATIONS.has(operationName)) {
    return;
  }

  if (!CombinedGraphQLErrors.is(error)) {
    return;
  }

  const isUnauthenticated = error.errors.some(
    (graphQLError) => graphQLError.extensions?.code === "UNAUTHENTICATED",
  );

  if (!isUnauthenticated) {
    return;
  }

  const { token, isAuthenticated, logout } = useAuthStore.getState();
  if ((!token && !isAuthenticated) || isHandlingSessionExpiry) {
    return;
  }

  isHandlingSessionExpiry = true;
  void logout()
    .then(() => {
      if (operationName !== "Me") {
        toast.error("Sua sessão expirou. Faça login novamente.");
      }
    })
    .finally(() => {
      isHandlingSessionExpiry = false;
    });
});

const httpLink = new HttpLink({
  uri: backendUrl,
  credentials: "include",
});

const authLink = new SetContextLink((prevContext) => {
  const token = useAuthStore.getState().token;
  return {
    headers: {
      ...prevContext.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  };
});

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache(),
});
