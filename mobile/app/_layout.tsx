import { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '../src/services/store';
import { Colors } from '../src/types/theme';

export default function RootLayout() {
  const { loadUser, user, isLoading } = useAuthStore();

  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      if (user) {
        router.replace('/(tabs)');
      } else {
        router.replace('/auth');
      }
    }
  }, [user, isLoading]);

  return (
    <>
      <StatusBar style="light" backgroundColor={Colors.primary} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="auth" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="mood/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="mood/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="note/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="note/[id]" options={{ presentation: 'modal' }} />
      </Stack>
    </>
  );
}
