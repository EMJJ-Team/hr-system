import { useApolloClient } from '@apollo/client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import {
  GetUserByIdDocument,
  useGetUserByIdQuery,
  useLoginMutation,
  useSignUpMutation,
  type GetUserByIdQuery,
} from '@/generated';
import { clearStoredToken, getStoredToken, setStoredToken } from '@/lib/auth-storage';

export type AuthUser = GetUserByIdQuery['getUserById'];

type AuthContextValue = {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  ready: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  signUp: (name: string, email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type TokenPayload = { userId?: string; exp?: number };

function decodeToken(token: string): TokenPayload | null {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const json = decodeURIComponent(
      globalThis
        .atob(padded)
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join('')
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
  if (payload.exp && payload.exp * 1000 < Date.now()) return null;
  return payload.userId;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const client = useApolloClient();
  const [token, setToken] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    getStoredToken()
      .then((stored) => {
        if (mounted) {
          setToken(stored);
          setHydrated(true);
        }
      })
      .catch(() => {
        if (mounted) setHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const userId = getUserIdFromToken(token);

  const {
    data,
    loading: userLoading,
    error: userError,
    refetch,
  } = useGetUserByIdQuery({
    variables: { userId: userId ?? '' },
    skip: !userId,
    fetchPolicy: 'cache-and-network',
  });

  const user = userId ? data?.getUserById ?? null : null;

  useEffect(() => {
    const userGone =
      userError?.message.includes('User not found') ||
      userError?.message.includes('Invalid user id');

    if ((token && !userId) || userGone) {
      void clearStoredToken().then(() => {
        setToken(null);
        void client.clearStore();
      });
    }
  }, [token, userId, userError, client]);

  const [loginMutation, { loading: loginLoading }] = useLoginMutation();
  const [signUpMutation, { loading: signUpLoading }] = useSignUpMutation();

  const applyAuth = useCallback(
    async (payload: { token: string; user: AuthUser }) => {
      await setStoredToken(payload.token);
      client.writeQuery({
        query: GetUserByIdDocument,
        variables: { userId: payload.user.id },
        data: { getUserById: { ...payload.user, __typename: 'User' } },
      });
      setToken(payload.token);
      return payload.user;
    },
    [client]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const { data: res } = await loginMutation({ variables: { email, password } });
      if (!res?.login) throw new Error('Нэвтрэхэд алдаа гарлаа');
      return applyAuth(res.login);
    },
    [loginMutation, applyAuth]
  );

  const signUp = useCallback(
    async (name: string, email: string, password: string) => {
      const { data: res } = await signUpMutation({ variables: { name, email, password } });
      if (!res?.signUp) throw new Error('Бүртгүүлэхэд алдаа гарлаа');
      return applyAuth(res.signUp);
    },
    [signUpMutation, applyAuth]
  );

  const logout = useCallback(async () => {
    await clearStoredToken();
    setToken(null);
    await client.clearStore();
  }, [client]);

  const refreshUser = useCallback(async () => {
    if (userId) {
      await refetch();
    }
  }, [userId, refetch]);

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
      logout,
      refreshUser,
    }),
    [token, user, userId, ready, loginLoading, signUpLoading, login, signUp, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
