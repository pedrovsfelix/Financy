import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from "@apollo/client";
import { SetContextLink } from "@apollo/client/link/context";
import { useAuthStore } from "@/stores/auth.store";

const backendUrl = import.meta.env.VITE_BACKEND_URL?.trim();

if (!backendUrl) {
  throw new Error(
    "Variável de ambiente VITE_BACKEND_URL não configurada. Verifique frontend/.env (baseado em .env.example).",
  );
}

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
  link: ApolloLink.from([authLink, httpLink]),
  cache: new InMemoryCache(),
});
