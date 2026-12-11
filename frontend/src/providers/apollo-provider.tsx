"use client";

import { ApolloProvider } from "@apollo/client";
import { useMemo } from "react";
import { makeClient } from "@/lib/apollo-client";
import { AuthProvider } from "@/providers/auth-provider";
import { ContentProvider } from "@/providers/content-provider";

export function AppApolloProvider({ children }: { children: React.ReactNode }) {
  const client = useMemo(() => makeClient(), []);
  return (
    <AuthProvider>
      <ContentProvider>
        <ApolloProvider client={client}>{children}</ApolloProvider>
      </ContentProvider>
    </AuthProvider>
  );
}
