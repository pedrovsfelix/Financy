import { create } from "zustand";
import { persist } from "zustand/middleware";
import { apolloClient } from "@/lib/graphql/apollo";
import {
  LOGIN_MUTATION,
  REGISTER_MUTATION,
} from "@/lib/graphql/mutations/auth";
import type { AuthPayload, User } from "@/types";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials {
  name: string;
  email: string;
  password: string;
}

interface LoginMutationResponse {
  login: AuthPayload;
}

interface RegisterMutationResponse {
  register: AuthPayload;
}

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  setSession: (payload: {
    user: User;
    token: string;
    refreshToken?: string | null;
  }) => void;
  login: (credentials: LoginCredentials) => Promise<AuthPayload>;
  signup: (credentials: SignupCredentials) => Promise<AuthPayload>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      setSession: ({ user, token, refreshToken = null }) =>
        set({
          user,
          token,
          refreshToken,
          isAuthenticated: true,
        }),
      login: async (credentials) => {
        const { data } = await apolloClient.mutate<LoginMutationResponse>({
          mutation: LOGIN_MUTATION,
          variables: { data: credentials },
        });

        const payload = data?.login;
        if (!payload) {
          throw new Error("Não foi possível concluir o login.");
        }

        await apolloClient.clearStore();

        set({
          user: payload.user,
          token: payload.token,
          refreshToken: payload.refreshToken,
          isAuthenticated: true,
        });

        return payload;
      },
      signup: async (credentials) => {
        const { data } = await apolloClient.mutate<RegisterMutationResponse>({
          mutation: REGISTER_MUTATION,
          variables: { data: credentials },
        });

        const payload = data?.register;
        if (!payload) {
          throw new Error("Não foi possível concluir o cadastro.");
        }

        await apolloClient.clearStore();

        set({
          user: payload.user,
          token: payload.token,
          refreshToken: payload.refreshToken,
          isAuthenticated: true,
        });

        return payload;
      },
      logout: async () => {
        set({
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
        });
        await apolloClient.clearStore();
      },
    }),
    {
      name: "financy-auth",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
