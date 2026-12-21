import { Link, Redirect, useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/providers/auth-provider';

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message;
  return 'Бүртгүүлэхэд алдаа гарлаа. Дахин оролдоно уу.';
}

export default function SignUpScreen() {
  const router = useRouter();
  const { signUp, loading, isAuthenticated, ready } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (ready && isAuthenticated) {
    return <Redirect href="/" />;
  }

  async function onSubmit() {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail || !password) {
      setError('Бүх талбарыг бөглөнө үү.');
      return;
    }

    setError(null);
    try {
      await signUp(trimmedName, trimmedEmail, password);
      router.replace('/');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-neutral-50 dark:bg-neutral-950">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            paddingHorizontal: 24,
            paddingVertical: 32,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="mx-auto w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
            <View className="mb-6">
              <Text className="text-2xl font-bold text-neutral-900 dark:text-white">
                Бүртгүүлэх
              </Text>
              <Text className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                Шинэ HR хэрэглэгчийн бүртгэл үүсгэх
              </Text>
            </View>

            {error ? (
              <View className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 dark:border-red-900/60 dark:bg-red-950/50">
                <Text className="text-sm text-red-700 dark:text-red-300">{error}</Text>
              </View>
            ) : null}

            <View className="gap-4">
              <View className="gap-1.5">
                <Text className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  Нэр
                </Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Таны нэр"
                  placeholderTextColor="#9ca3af"
                  autoComplete="name"
                  editable={!loading}
                  className="rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base text-neutral-900 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                />
              </View>

              <View className="gap-1.5">
                <Text className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  И-мэйл
                </Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@company.com"
                  placeholderTextColor="#9ca3af"
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  textContentType="emailAddress"
                  autoComplete="email"
                  editable={!loading}
                  className="rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base text-neutral-900 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                />
              </View>

              <View className="gap-1.5">
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                    Нууц үг
                  </Text>
                  <Pressable onPress={() => setShowPassword((prev) => !prev)} hitSlop={8}>
                    <Text className="text-xs font-medium text-blue-600 dark:text-blue-400">
                      {showPassword ? 'Нуух' : 'Харах'}
                    </Text>
                  </Pressable>
                </View>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor="#9ca3af"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="newPassword"
                  autoComplete="new-password"
                  returnKeyType="done"
                  onSubmitEditing={onSubmit}
                  editable={!loading}
                  className="rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base text-neutral-900 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                />
              </View>

              <Pressable
                onPress={onSubmit}
                disabled={loading}
                className="mt-2 flex-row items-center justify-center rounded-xl bg-neutral-900 px-4 py-3.5 active:opacity-80 disabled:opacity-60 dark:bg-white"
              >
                {loading ? (
                  <ActivityIndicator size="small" color={Platform.OS === 'ios' ? '#888' : '#fff'} />
                ) : (
                  <Text className="text-base font-semibold text-white dark:text-neutral-900">
                    Бүртгүүлэх
                  </Text>
                )}
              </Pressable>
            </View>

            <View className="mt-6 flex-row items-center justify-center gap-1">
              <Text className="text-sm text-neutral-500 dark:text-neutral-400">
                Аль хэдийн бүртгэлтэй юу?
              </Text>
              <Link href={'/login' as Href} asChild>
                <Pressable hitSlop={8}>
                  <Text className="text-sm font-semibold text-neutral-900 underline dark:text-white">
                    Нэвтрэх
                  </Text>
                </Pressable>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
