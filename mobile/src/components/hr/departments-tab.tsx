import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  useCreateDepartmentMutation,
  useDeleteDepartmentMutation,
  type GetDepartmentsQuery,
  type GetUsersQuery,
} from '@/generated';

type Department = GetDepartmentsQuery['getDepartments'][number];
type User = GetUsersQuery['getUsers'][number];

type DepartmentsTabProps = {
  departments: Department[];
  users: User[];
  onRefresh: () => Promise<void>;
};

export function DepartmentsTab({ departments, users, onRefresh }: DepartmentsTabProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [createDepartmentMutation, { loading: saving }] = useCreateDepartmentMutation();
  const [deleteDepartmentMutation] = useDeleteDepartmentMutation();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter(
      (d) =>
        d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q)
    );
  }, [departments, query]);

  async function onCreate() {
    const trimmedName = name.trim();
    const trimmedDesc = description.trim();
    if (!trimmedName || !trimmedDesc) {
      setError('Нэр болон тайлбарыг бөглөнө үү.');
      return;
    }

    setError(null);
    try {
      await createDepartmentMutation({
        variables: { input: { name: trimmedName, description: trimmedDesc } },
      });
      await onRefresh();
      setName('');
      setDescription('');
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Алба үүсгэхэд алдаа гарлаа');
    }
  }

  async function performDelete(dept: Department) {
    try {
      await deleteDepartmentMutation({ variables: { id: dept.id } });
      await onRefresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Устгахад алдаа гарлаа';
      if (Platform.OS === 'web') {
        globalThis.alert?.(msg);
      } else {
        Alert.alert('Алдаа', msg);
      }
    }
  }

  function confirmDelete(dept: Department) {
    if (Platform.OS === 'web') {
      if (globalThis.confirm?.(`"${dept.name}" албыг устгах уу?`)) {
        void performDelete(dept);
      }
      return;
    }
    Alert.alert('Алба устгах', `"${dept.name}" албыг устгахдаа итгэлтэй байна уу?`, [
      { text: 'Болих', style: 'cancel' },
      { text: 'Устгах', style: 'destructive', onPress: () => void performDelete(dept) },
    ]);
  }

  return (
    <View className="gap-4">
      <View className="flex-row gap-2.5">
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Алба хайх…"
          placeholderTextColor="#9ca3af"
          className="flex-1 rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
        />
        <Pressable
          onPress={() => {
            setError(null);
            setOpen(true);
          }}
          className="items-center justify-center rounded-xl bg-neutral-900 px-4 py-3 active:opacity-80 dark:bg-white"
        >
          <Text className="text-sm font-semibold text-white dark:text-neutral-900">
            + Нэмэх
          </Text>
        </Pressable>
      </View>

      {filtered.length === 0 ? (
        <View className="rounded-2xl border border-neutral-200 bg-white p-8 dark:border-neutral-800 dark:bg-neutral-900">
          <Text className="text-center text-sm text-neutral-500 dark:text-neutral-400">
            Алба олдсонгүй
          </Text>
        </View>
      ) : (
        <View className="gap-2.5">
          {filtered.map((dept) => {
            const memberCount = users.filter(
              (u) => u.departmentId === dept.id || u.department?.id === dept.id
            ).length;

            return (
              <View
                key={dept.id}
                className="rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
              >
                <View className="flex-row items-start justify-between gap-3">
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-neutral-900 dark:text-white">
                      {dept.name}
                    </Text>
                    <Text className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                      {dept.description}
                    </Text>
                  </View>
                  <View className="rounded-full bg-neutral-100 px-2.5 py-1 dark:bg-neutral-800">
                    <Text className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                      {memberCount} хүн
                    </Text>
                  </View>
                </View>

                <View className="mt-3 flex-row items-center justify-between border-t border-neutral-100 pt-2.5 dark:border-neutral-800">
                  <Text className="text-xs text-neutral-400 dark:text-neutral-500">
                    Үүсгэсэн:{' '}
                    {new Date(dept.createdAt).toLocaleDateString('mn-MN', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </Text>
                  <Pressable onPress={() => confirmDelete(dept)} hitSlop={8}>
                    <Text className="text-xs font-medium text-red-600 dark:text-red-400">
                      Устгах
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Create Department Modal */}
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!saving) setOpen(false);
        }}
      >
        <View className="flex-1 items-center justify-center bg-black/50 px-6">
          <View className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
            <Text className="text-lg font-bold text-neutral-900 dark:text-white">
              Шинэ алба нэмэх
            </Text>

            {error ? (
              <Text className="mt-2 text-xs text-red-600 dark:text-red-400">{error}</Text>
            ) : null}

            <View className="mt-4 gap-3">
              <View className="gap-1">
                <Text className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                  Албаны нэр
                </Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Жишээ: Инженерийн алба"
                  placeholderTextColor="#9ca3af"
                  editable={!saving}
                  className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                />
              </View>

              <View className="gap-1">
                <Text className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                  Тайлбар
                </Text>
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Албаны чиг үүрэг, тайлбар…"
                  placeholderTextColor="#9ca3af"
                  multiline
                  numberOfLines={3}
                  editable={!saving}
                  className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                />
              </View>
            </View>

            <View className="mt-5 flex-row gap-2.5">
              <Pressable
                disabled={saving}
                onPress={() => setOpen(false)}
                className="flex-1 items-center rounded-xl bg-neutral-100 py-3 dark:bg-neutral-800"
              >
                <Text className="text-sm font-semibold text-neutral-700 dark:text-neutral-200">
                  Болих
                </Text>
              </Pressable>
              <Pressable
                disabled={saving}
                onPress={onCreate}
                className="flex-1 items-center rounded-xl bg-neutral-900 py-3 dark:bg-white"
              >
                {saving ? (
                  <ActivityIndicator size="small" />
                ) : (
                  <Text className="text-sm font-semibold text-white dark:text-neutral-900">
                    Хадгалах
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
