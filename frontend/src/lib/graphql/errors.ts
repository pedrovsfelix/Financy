export function getGraphQLErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (error && typeof error === "object") {
    const maybeGql = error as {
      errors?: Array<{ message?: string }>;
      graphQLErrors?: Array<{ message?: string }>;
      message?: string;
    };

    const firstGraphQLMessage =
      maybeGql.errors?.[0]?.message ?? maybeGql.graphQLErrors?.[0]?.message;
    if (firstGraphQLMessage?.trim()) {
      return firstGraphQLMessage;
    }

    if (maybeGql.message?.includes("Failed to fetch")) {
      return "Não foi possível conectar ao servidor. Verifique se o back-end está em execução.";
    }

    if (maybeGql.message?.trim()) {
      return maybeGql.message;
    }
  }

  return fallback;
}
