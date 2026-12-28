"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { useApolloClient } from "@apollo/client";
import { clearToken, getToken, setToken } from "@/lib/auth-storage";
import {
  GetMyPermissionsDocument,
  GetUserByIdDocument,
  useGetUserByIdQuery,
  useLoginMutation,
  useSignUpMutation,
  type GetUserByIdQuery,
} from "@/generated";

export type AuthUser = GetUserByIdQuery["getUserById"];

type AuthContextValue = {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  /** false until the client has read storage and loaded the user */
  ready: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  signUp: (name: string, email: string, password: string, phone?: string) => Promise<AuthUser>;
  loginWithToken: (token: string) => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/* ---------- JWT: read userId and expiry (no verification, server does that) ---------- */

type TokenPayload = { userId?: string; exp?: number };

function decodeToken(token: string): TokenPayload | null {
  try {
    const part = token.split(".")[1];
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
        .join("")
    );
    return JSON.parse(json) as TokenPayload;
  } catch {
    return null;
  }
}

function getUserIdFromToken(token: string | null): string | null {
  if (!token) return null;
  const payload = decodeToken(token);
  if (!payload?.userId) return null;
  if (payload.exp && payload.exp * 1000 < Date.now()) return null; // expired
  return payload.userId;
}

/* ---------- Token store (localStorage + subscribers) ---------- */

const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

const subscribeToken = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener); // other tabs
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};

const saveToken = (token: string) => {
  setToken(token);
  notify();
};

const removeToken = () => {
  clearToken();
  notify();
};

const noopSubscribe = () => () => {};

/* ---------- Provider ---------- */

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const client = useApolloClient();

  // null on the server and first paint, real value after hydration
  const token = useSyncExternalStore(subscribeToken, getToken, () => null);
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);

  const userId = getUserIdFromToken(token);

  const {
    data,
    loading: userLoading,
    error: userError,
  } = useGetUserByIdQuery({
    variables: { userId: userId ?? "" },
    skip: !userId,
    fetchPolicy: "cache-and-network",
  });

  const user = userId ? data?.getUserById ?? null : null;

  // Expired/broken token, or the user no longer exists → log out
  useEffect(() => {
    const userGone =
      userError?.message.includes("User not found") ||
      userError?.message.includes("Invalid user id");

    if ((token && !userId) || userGone) {
      removeToken();
      void client.clearStore();
    }
  }, [token, userId, userError, client]);

  const [loginMutation, { loading: loginLoading }] = useLoginMutation();
  const [signUpMutation, { loading: signUpLoading }] = useSignUpMutation();

  const applyAuth = useCallback(
    (payload: { token: string; user: AuthUser }) => {
      // Put the user in the cache first so it shows immediately
      client.writeQuery({
        query: GetUserByIdDocument,
        variables: { userId: payload.user.id },
        data: { getUserById: { ...payload.user, __typename: "User" } },
      });
      saveToken(payload.token);
      void client.refetchQueries({ include: [GetMyPermissionsDocument] });
      return payload.user;
    },
    [client]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const { data } = await loginMutation({ variables: { email, password } });
      if (!data?.login) throw new Error("Login failed");
      return applyAuth(data.login);
    },
    [loginMutation, applyAuth]
  );

  const signUp = useCallback(
    async (name: string, email: string, password: string, phone?: string) => {
      const { data } = await signUpMutation({
        variables: { name, email, phone: phone?.trim() || undefined, password },
      });
      if (!data?.signUp) throw new Error("Sign up failed");
      return applyAuth(data.signUp);
    },
    [signUpMutation, applyAuth]
  );

  const loginWithToken = useCallback((next: string) => {
    saveToken(next);
  }, []);

  const logout = useCallback(async () => {
    removeToken();
    await client.clearStore();
  }, [client]);

  const ready = hydrated && (!userId || !!data || !!userError || !userLoading);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(userId && user),
      ready,
      loading: loginLoading || signUpLoading,
      login,
      signUp,
      loginWithToken,
      logout,
    }),
    [token, user, userId, ready, loginLoading, signUpLoading, login, signUp, loginWithToken, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}