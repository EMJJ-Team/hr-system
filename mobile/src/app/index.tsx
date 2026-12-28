import { Redirect, useRouter, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DashboardTab, type HrTab } from '@/components/hr/dashboard-tab';
import { DepartmentsTab } from '@/components/hr/departments-tab';
import { ProfileTab } from '@/components/hr/profile-tab';
import { UsersTab } from '@/components/hr/users-tab';
import { useGetDepartmentsQuery, useGetUsersQuery } from '@/generated';
import { useAuth } from '@/providers/auth-provider';

const TABS: { key: HrTab; label: string; title: string }[] = [
  { key: 'dashboard', label: 'Нүүр', title: 'Хянах самбар' },
  { key: 'users', label: 'Ажилтнууд', title: 'Ажилтнууд' },
  { key: 'departments', label: 'Алба', title: 'Алба / хэлтэс' },
  { key: 'profile', label: 'Профайл', title: 'Миний профайл' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { user, ready, isAuthenticated, logout, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState<HrTab>('dashboard');
  const [refreshing, setRefreshing] = useState(false);

  const {
    data: deptData,
    loading: deptLoading,
    error: deptError,
    refetch: refetchDepts,
  } = useGetDepartmentsQuery({
    skip: !isAuthenticated,
    fetchPolicy: 'cache-and-network',
  });

  const {
    data: usersData,
    loading: usersLoading,
    error: usersError,
    refetch: refetchUsers,
  } = useGetUsersQuery({
    skip: !isAuthenticated,
    fetchPolicy: 'cache-and-network',
  });

  const departments = deptData?.getDepartments ?? [];
  const users = usersData?.getUsers ?? [];
  const loadingData = (deptLoading || usersLoading) && !deptData && !usersData;
  const error = deptError?.message ?? usersError?.message ?? null;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchDepts(), refetchUsers(), refreshUser()]);
    } finally {
      setRefreshing(false);
    }
  }, [refetchDepts, refetchUsers, refreshUser]);

  if (!ready) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-neutral-50 dark:bg-neutral-950">
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  if (!isAuthenticated || !user) {
    return <Redirect href={'/login' as Href} />;
  }

  async function onLogout() {
    await logout();
    router.replace('/login' as Href);
  }

  const currentTab = TABS.find((t) => t.key === activeTab) ?? TABS[0];

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-neutral-50 dark:bg-neutral-950">
      {/* Header */}
      <View className="flex-row items-center justify-between border-b border-neutral-200 bg-white px-5 py-3.5 dark:border-neutral-800 dark:bg-neutral-900">
        <View>
          <Text className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            HR System
          </Text>
          <Text className="text-lg font-bold text-neutral-900 dark:text-white">
            {currentTab.title}
          </Text>
        </View>
        <Pressable
          onPress={onRefresh}
          disabled={refreshing}
          className="rounded-lg border border-neutral-200 px-3 py-1.5 active:opacity-70 dark:border-neutral-700"
        >
          <Text className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
            {refreshing ? 'Шинэчилж…' : 'Шинэчлэх'}
          </Text>
        </Pressable>
      </View>

      {/* Main Content */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 24,
        }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View className="mx-auto w-full max-w-xl">
          {error ? (
            <View className="mb-4 flex-row items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 dark:border-red-900/60 dark:bg-red-950/50">
              <Text className="flex-1 pr-3 text-xs text-red-700 dark:text-red-300">{error}</Text>
              <Pressable onPress={onRefresh} hitSlop={8}>
                <Text className="text-xs font-semibold text-red-700 underline dark:text-red-300">
                  Дахин
                </Text>
              </Pressable>
            </View>
          ) : null}

          {loadingData ? (
            <View className="items-center justify-center py-16">
              <ActivityIndicator size="large" />
              <Text className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
                Ачаалж байна…
              </Text>
            </View>
          ) : null}

          {!loadingData && activeTab === 'dashboard' ? (
            <DashboardTab
              user={user}
              users={users}
              departments={departments}
              onNavigate={setActiveTab}
            />
          ) : null}

          {!loadingData && activeTab === 'users' ? (
            <UsersTab users={users} departments={departments} onRefresh={onRefresh} />
          ) : null}

          {!loadingData && activeTab === 'departments' ? (
            <DepartmentsTab departments={departments} users={users} onRefresh={onRefresh} />
          ) : null}

          {!loadingData && activeTab === 'profile' ? (
            <ProfileTab user={user} onRefresh={onRefresh} onLogout={onLogout} />
          ) : null}
        </View>
      </ScrollView>

      {/* Bottom Tab Bar */}
      <View className="flex-row border-t border-neutral-200 bg-white px-2 py-2 dark:border-neutral-800 dark:bg-neutral-900">
        {TABS.map((tab) => {
          const active = tab.key === activeTab;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              className={`flex-1 items-center rounded-xl py-2 ${
                active ? 'bg-neutral-900 dark:bg-white' : ''
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  active
                    ? 'text-white dark:text-neutral-900'
                    : 'text-neutral-500 dark:text-neutral-400'
                }`}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}
