import { create } from "zustand";
import { persist } from "zustand/middleware";
import { apolloClient } from "@/lib/graphql/apollo";
import {
  LOGIN_MUTATION,
  REGISTER_MUTATION,
  UPDATE_PROFILE_MUTATION,
} from "@/lib/graphql/mutations/auth";
import { ME_QUERY } from "@/lib/graphql/queries/auth";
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

interface UpdateProfileMutationResponse {
  updateProfile: User;
}

interface MeQueryResponse {
  me: User;
}

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setSession: (payload: {
    user: User;
    token: string;
    refreshToken?: string | null;
  }) => void;
  validateSession: () => Promise<void>;
  login: (credentials: LoginCredentials) => Promise<AuthPayload>;
  signup: (credentials: SignupCredentials) => Promise<AuthPayload>;
  updateProfile: (payload: { name: string }) => Promise<User>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      setSession: ({ user, token, refreshToken = null }) =>
        set({
          user,
          token,
          refreshToken,
          isAuthenticated: true,
          isLoading: false,
        }),
      validateSession: async () => {
        const token = get().token;
        if (!token) {
          set({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,
            isLoading: false,
          });
          return;
        }

        set({ isLoading: true });
        try {
          const { data } = await apolloClient.query<MeQueryResponse>({
            query: ME_QUERY,
            fetchPolicy: "network-only",
          });

          if (!data?.me) {
            throw new Error("Sessão inválida.");
          }

          set({
            user: data.me,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch {
          set({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,
            isLoading: false,
          });
          await apolloClient.clearStore();
        }
      },
      login: async (credentials) => {
        set({ isLoading: true });
        try {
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
            isLoading: false,
          });

          return payload;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },
      signup: async (credentials) => {
        set({ isLoading: true });
        try {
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
            isLoading: false,
          });

          return payload;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },
      updateProfile: async (payload) => {
        const { data } =
          await apolloClient.mutate<UpdateProfileMutationResponse>({
            mutation: UPDATE_PROFILE_MUTATION,
            variables: { data: payload },
          });

        const updatedUser = data?.updateProfile;
        if (!updatedUser) {
          throw new Error("Não foi possível atualizar o perfil.");
        }

        set({ user: updatedUser });
        return updatedUser;
      },
      logout: async () => {
        set({
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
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
