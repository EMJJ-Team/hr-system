import { Pressable, Text, View } from 'react-native';

import type { GetDepartmentsQuery, GetUsersQuery } from '@/generated';
import type { AuthUser } from '@/providers/auth-provider';

export type HrTab = 'dashboard' | 'users' | 'departments' | 'profile';

type Department = GetDepartmentsQuery['getDepartments'][number];
type User = GetUsersQuery['getUsers'][number];

type DashboardTabProps = {
  user: AuthUser;
  users: User[];
  departments: Department[];
  onNavigate: (tab: HrTab) => void;
};

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function formatDate(iso?: string | null) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('mn-MN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function DashboardTab({ user, users, departments, onNavigate }: DashboardTabProps) {
  const assignedCount = users.filter((u) => u.departmentId || u.department).length;
  const recentUsers = [...users]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <View className="gap-4">
      {/* Welcome Card */}
      <View className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <View className="flex-row items-center gap-3.5">
          <View className="h-12 w-12 items-center justify-center rounded-full bg-neutral-900 dark:bg-white">
            <Text className="text-base font-bold text-white dark:text-neutral-900">
              {getInitials(user.name)}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Тавтай морил
            </Text>
            <Text className="text-xl font-bold text-neutral-900 dark:text-white" numberOfLines={1}>
              {user.name}
            </Text>
            <Text className="text-xs text-neutral-500 dark:text-neutral-400" numberOfLines={1}>
              {user.department ? user.department.name : 'Алба хуваарилагдаагүй'}
            </Text>
          </View>
        </View>
      </View>

      {/* KPI Cards */}
      <View className="flex-row gap-3">
        <Pressable
          onPress={() => onNavigate('users')}
          className="flex-1 rounded-2xl border border-neutral-200 bg-white p-4 active:opacity-80 dark:border-neutral-800 dark:bg-neutral-900"
        >
          <Text className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Нийт ажилтан
          </Text>
          <Text className="mt-1.5 text-3xl font-bold text-neutral-900 dark:text-white">
            {users.length}
          </Text>
          <Text className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            {assignedCount} албанд харьяатай
          </Text>
        </Pressable>

        <Pressable
          onPress={() => onNavigate('departments')}
          className="flex-1 rounded-2xl border border-neutral-200 bg-white p-4 active:opacity-80 dark:border-neutral-800 dark:bg-neutral-900"
        >
          <Text className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Алба / хэлтэс
          </Text>
          <Text className="mt-1.5 text-3xl font-bold text-neutral-900 dark:text-white">
            {departments.length}
          </Text>
          <Text className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Идэвхтэй бүтэц
          </Text>
        </Pressable>
      </View>

      {/* Quick Actions */}
      <View className="flex-row gap-2.5">
        <Pressable
          onPress={() => onNavigate('users')}
          className="flex-1 items-center rounded-xl bg-neutral-900 px-3 py-3 active:opacity-80 dark:bg-white"
        >
          <Text className="text-xs font-semibold text-white dark:text-neutral-900">
            Ажилтнуудыг харах
          </Text>
        </Pressable>
        <Pressable
          onPress={() => onNavigate('departments')}
          className="flex-1 items-center rounded-xl border border-neutral-300 bg-white px-3 py-3 active:opacity-80 dark:border-neutral-700 dark:bg-neutral-900"
        >
          <Text className="text-xs font-semibold text-neutral-900 dark:text-white">
            Алба удирдах
          </Text>
        </Pressable>
      </View>

      {/* Recent Employees */}
      <View className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-sm font-semibold text-neutral-900 dark:text-white">
            Сүүлд бүртгүүлсэн ажилтнууд
          </Text>
          <Pressable onPress={() => onNavigate('users')} hitSlop={8}>
            <Text className="text-xs font-medium text-blue-600 dark:text-blue-400">Бүгд</Text>
          </Pressable>
        </View>

        {recentUsers.length === 0 ? (
          <Text className="py-4 text-center text-sm text-neutral-500 dark:text-neutral-400">
            Ажилтан олдсонгүй
          </Text>
        ) : (
          <View className="gap-3">
            {recentUsers.map((emp) => (
              <View
                key={emp.id}
                className="flex-row items-center gap-3 border-b border-neutral-100 pb-3 last:border-b-0 last:pb-0 dark:border-neutral-800"
              >
                <View className="h-9 w-9 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800">
                  <Text className="text-xs font-bold text-neutral-700 dark:text-neutral-200">
                    {getInitials(emp.name)}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text
                    className="text-sm font-medium text-neutral-900 dark:text-white"
                    numberOfLines={1}
                  >
                    {emp.name}
                  </Text>
                  <Text
                    className="text-xs text-neutral-500 dark:text-neutral-400"
                    numberOfLines={1}
                  >
                    {emp.email}
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                    {emp.department?.name ?? '—'}
                  </Text>
                  <Text className="text-[11px] text-neutral-400 dark:text-neutral-500">
                    {formatDate(emp.createdAt)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Departments Summary */}
      <View className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-sm font-semibold text-neutral-900 dark:text-white">
            Алба / хэлтсүүд
          </Text>
          <Pressable onPress={() => onNavigate('departments')} hitSlop={8}>
            <Text className="text-xs font-medium text-blue-600 dark:text-blue-400">Бүгд</Text>
          </Pressable>
        </View>

        {departments.length === 0 ? (
          <Text className="py-4 text-center text-sm text-neutral-500 dark:text-neutral-400">
            Алба бүртгэгдээгүй байна
          </Text>
        ) : (
          <View className="gap-2.5">
            {departments.slice(0, 4).map((dept) => {
              const count = users.filter(
                (u) => u.departmentId === dept.id || u.department?.id === dept.id
              ).length;
              return (
                <View
                  key={dept.id}
                  className="flex-row items-center justify-between rounded-xl bg-neutral-50 px-3.5 py-2.5 dark:bg-neutral-800/60"
                >
                  <View className="flex-1 pr-2">
                    <Text
                      className="text-sm font-medium text-neutral-900 dark:text-white"
                      numberOfLines={1}
                    >
                      {dept.name}
                    </Text>
                    <Text
                      className="text-xs text-neutral-500 dark:text-neutral-400"
                      numberOfLines={1}
                    >
                      {dept.description}
                    </Text>
                  </View>
                  <View className="rounded-full bg-white px-2.5 py-1 dark:bg-neutral-900">
                    <Text className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      {count} хүн
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </View>
  );
}
