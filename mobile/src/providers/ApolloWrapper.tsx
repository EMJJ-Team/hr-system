import { ApolloClient, ApolloProvider, HttpLink, InMemoryCache, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import Constants from 'expo-constants';
import { useState } from 'react';
import { Platform } from 'react-native';

import { getStoredToken } from '@/lib/auth-storage';

const BACKEND_PORT = 4000;
const GRAPHQL_PATH = '/api/graphql';

function resolveGraphqlUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_GRAPHQL_URL?.trim();
  if (envUrl) return envUrl;

  if (Platform.OS === 'web') {
    return `http://localhost:${BACKEND_PORT}${GRAPHQL_PATH}`;
  }

  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as unknown as { manifest2?: { extra?: { expoGo?: { debuggerHost?: string } } } })
      .manifest2?.extra?.expoGo?.debuggerHost;

  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host) {
      return `http://${host}:${BACKEND_PORT}${GRAPHQL_PATH}`;
    }
  }

  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${BACKEND_PORT}${GRAPHQL_PATH}`;
  }

  return `http://localhost:${BACKEND_PORT}${GRAPHQL_PATH}`;
}

export const GRAPHQL_URL = resolveGraphqlUrl();

function makeClient() {
  const httpLink = new HttpLink({ uri: GRAPHQL_URL });

  const authLink = setContext(async (_, { headers }) => {
    const token = await getStoredToken();
    return {
      headers: {
        ...headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    };
  });

  return new ApolloClient({
    link: from([authLink, httpLink]),
    cache: new InMemoryCache(),
  });
}

export function ApolloWrapper({ children }: { children: React.ReactNode }) {
  const [client] = useState(makeClient);
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}
