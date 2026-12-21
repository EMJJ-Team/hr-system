import { Pressable, Text, View } from 'react-native';

import { GRAPHQL_URL } from '@/providers/ApolloWrapper';
import type { AuthUser } from '@/providers/auth-provider';

type ProfileTabProps = {
  user: AuthUser;
  onRefresh: () => Promise<void>;
  onLogout: () => Promise<void>;
};

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function ProfileTab({ user, onRefresh, onLogout }: ProfileTabProps) {
  const joined = new Date(user.createdAt).toLocaleDateString('mn-MN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <View className="gap-4">
      <View className="items-center rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <View className="h-16 w-16 items-center justify-center rounded-full bg-neutral-900 dark:bg-white">
          <Text className="text-xl font-bold text-white dark:text-neutral-900">
            {getInitials(user.name)}
          </Text>
        </View>
        <Text className="mt-3 text-xl font-bold text-neutral-900 dark:text-white">
          {user.name}
        </Text>
        <Text className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">
          {user.email}
        </Text>
        <View className="mt-3 rounded-full bg-neutral-100 px-3 py-1 dark:bg-neutral-800">
          <Text className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
            {user.department?.name ?? 'Алба хуваарилагдаагүй'}
          </Text>
        </View>
      </View>

      <View className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <Text className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          Дэлгэрэнгүй мэдээлэл
        </Text>

        <View className="gap-3">
          <View className="flex-row items-center justify-between border-b border-neutral-100 pb-2.5 dark:border-neutral-800">
            <Text className="text-sm text-neutral-500 dark:text-neutral-400">Бүртгүүлсэн</Text>
            <Text className="text-sm font-medium text-neutral-900 dark:text-white">{joined}</Text>
          </View>
          <View className="flex-row items-center justify-between border-b border-neutral-100 pb-2.5 dark:border-neutral-800">
            <Text className="text-sm text-neutral-500 dark:text-neutral-400">Хэрэглэгчийн ID</Text>
            <Text
              className="max-w-[60%] text-xs font-mono text-neutral-700 dark:text-neutral-300"
              numberOfLines={1}
            >
              {user.id}
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-neutral-500 dark:text-neutral-400">API хаяг</Text>
            <Text
              className="max-w-[60%] text-xs text-neutral-700 dark:text-neutral-300"
              numberOfLines={1}
            >
              {GRAPHQL_URL}
            </Text>
          </View>
        </View>
      </View>

      <Pressable
        onPress={onRefresh}
        className="items-center justify-center rounded-xl border border-neutral-300 bg-white px-4 py-3.5 active:opacity-80 dark:border-neutral-700 dark:bg-neutral-900"
      >
        <Text className="text-sm font-semibold text-neutral-900 dark:text-white">
          Мэдээлэл шинэчлэх
        </Text>
      </Pressable>

      <Pressable
        onPress={onLogout}
        className="items-center justify-center rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 active:opacity-80 dark:border-red-900/60 dark:bg-red-950/50"
      >
        <Text className="text-base font-semibold text-red-700 dark:text-red-300">Гарах</Text>
      </Pressable>
    </View>
  );
}
