"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useGetMyPermissionsQuery } from "@/generated";
import { useAuth } from "@/providers/auth-provider";

export function usePermissions() {
  const { token } = useAuth();

  const { data, loading, error, refetch } = useGetMyPermissionsQuery({
    skip: !token,
    fetchPolicy: "cache-and-network",
  });

  useEffect(() => {
    if (!token) return;
    void refetch();

    const onFocus = () => {
      if (document.visibilityState === "visible") {
        void refetch();
      }
    };

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [token, refetch]);

  const permissions = useMemo(
    () => (token ? (data?.getMyPermissions ?? []) : []),
    [token, data]
  );

  const permissionSet = useMemo(
    () => new Set(permissions.map((p) => p.code)),
    [permissions]
  );

  const can = useCallback(
    (code: string) => permissionSet.has(code),
    [permissionSet]
  );

  const canAny = useCallback(
    (codes: string[]) => codes.some((code) => permissionSet.has(code)),
    [permissionSet]
  );

  const canAll = useCallback(
    (codes: string[]) => codes.every((code) => permissionSet.has(code)),
    [permissionSet]
  );

  return {
    permissions,
    permissionSet,
    loading: Boolean(token) && loading && !data,
    error,
    can,
    canAny,
    canAll,
    refetch,
  };
}
