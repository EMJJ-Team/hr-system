import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  useAssignUserDepartmentMutation,
  type GetDepartmentsQuery,
  type GetUsersQuery,
} from '@/generated';

type Department = GetDepartmentsQuery['getDepartments'][number];
type User = GetUsersQuery['getUsers'][number];

type UsersTabProps = {
  users: User[];
  departments: Department[];
  onRefresh: () => Promise<void>;
};

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function UsersTab({ users, departments, onRefresh }: UsersTabProps) {
  const [query, setQuery] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState<string>('all');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [assignDepartmentMutation, { loading: saving }] = useAssignUserDepartmentMutation();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      const deptId = u.departmentId ?? u.department?.id ?? null;
      const matchesDept = selectedDeptId === 'all' || deptId === selectedDeptId;
      const matchesQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.department?.name.toLowerCase().includes(q) ?? false);
      return matchesDept && matchesQuery;
    });
  }, [users, query, selectedDeptId]);

  async function assignDepartment(departmentId: string | null) {
    if (!editingUser) return;
    setError(null);
    try {
      await assignDepartmentMutation({
        variables: { userId: editingUser.id, departmentId },
      });
      await onRefresh();
      setEditingUser(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Алба шинэчлэхэд алдаа гарлаа');
    }
  }

  return (
    <View className="gap-4">
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Нэр, и-мэйлээр хайх…"
        placeholderTextColor="#9ca3af"
        className="rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
      />

      {/* Department Filter Chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2">
          <Pressable
            onPress={() => setSelectedDeptId('all')}
            className={`rounded-full px-3.5 py-1.5 ${
              selectedDeptId === 'all'
                ? 'bg-neutral-900 dark:bg-white'
                : 'border border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-900'
            }`}
          >
            <Text
              className={`text-xs font-medium ${
                selectedDeptId === 'all'
                  ? 'text-white dark:text-neutral-900'
                  : 'text-neutral-700 dark:text-neutral-300'
              }`}
            >
              Бүгд ({users.length})
            </Text>
          </Pressable>
          {departments.map((dept) => {
            const active = selectedDeptId === dept.id;
            return (
              <Pressable
                key={dept.id}
                onPress={() => setSelectedDeptId(dept.id)}
                className={`rounded-full px-3.5 py-1.5 ${
                  active
                    ? 'bg-neutral-900 dark:bg-white'
                    : 'border border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-900'
                }`}
              >
                <Text
                  className={`text-xs font-medium ${
                    active
                      ? 'text-white dark:text-neutral-900'
                      : 'text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  {dept.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Users List */}
      {filtered.length === 0 ? (
        <View className="rounded-2xl border border-neutral-200 bg-white p-8 dark:border-neutral-800 dark:bg-neutral-900">
          <Text className="text-center text-sm text-neutral-500 dark:text-neutral-400">
            Тохирох ажилтан олдсонгүй
          </Text>
        </View>
      ) : (
        <View className="gap-2.5">
          {filtered.map((emp) => (
            <Pressable
              key={emp.id}
              onPress={() => {
                setError(null);
                setEditingUser(emp);
              }}
              className="flex-row items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4 active:opacity-80 dark:border-neutral-800 dark:bg-neutral-900"
            >
              <View className="h-10 w-10 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800">
                <Text className="text-xs font-bold text-neutral-700 dark:text-neutral-200">
                  {getInitials(emp.name)}
                </Text>
              </View>
              <View className="flex-1">
                <Text
                  className="text-sm font-semibold text-neutral-900 dark:text-white"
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
              <View className="rounded-full bg-neutral-100 px-2.5 py-1 dark:bg-neutral-800">
                <Text className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                  {emp.department?.name ?? 'Албагүй'}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}

      {/* Assign Department Modal */}
      <Modal
        visible={Boolean(editingUser)}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!saving) setEditingUser(null);
        }}
      >
        <View className="flex-1 items-center justify-center bg-black/50 px-6">
          <View className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
            <Text className="text-lg font-bold text-neutral-900 dark:text-white">
              Алба хуваарилах
            </Text>
            <Text className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {editingUser?.name} ({editingUser?.email})
            </Text>

            {error ? (
              <Text className="mt-3 text-xs text-red-600 dark:text-red-400">{error}</Text>
            ) : null}

            <View className="mt-4 gap-2">
              <Pressable
                disabled={saving}
                onPress={() => assignDepartment(null)}
                className="rounded-xl border border-neutral-200 px-4 py-3 active:opacity-80 dark:border-neutral-700"
              >
                <Text className="text-sm text-neutral-700 dark:text-neutral-300">
                  Албагүй болгох
                </Text>
              </Pressable>

              {departments.map((dept) => {
                const isCurrent =
                  editingUser?.departmentId === dept.id || editingUser?.department?.id === dept.id;
                return (
                  <Pressable
                    key={dept.id}
                    disabled={saving}
                    onPress={() => assignDepartment(dept.id)}
                    className={`flex-row items-center justify-between rounded-xl border px-4 py-3 active:opacity-80 ${
                      isCurrent
                        ? 'border-neutral-900 bg-neutral-900 dark:border-white dark:bg-white'
                        : 'border-neutral-200 dark:border-neutral-700'
                    }`}
                  >
                    <Text
                      className={`text-sm font-medium ${
                        isCurrent
                          ? 'text-white dark:text-neutral-900'
                          : 'text-neutral-900 dark:text-white'
                      }`}
                    >
                      {dept.name}
                    </Text>
                    {saving ? <ActivityIndicator size="small" /> : null}
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              disabled={saving}
              onPress={() => setEditingUser(null)}
              className="mt-4 items-center rounded-xl bg-neutral-100 py-3 dark:bg-neutral-800"
            >
              <Text className="text-sm font-semibold text-neutral-700 dark:text-neutral-200">
                Хаах
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
