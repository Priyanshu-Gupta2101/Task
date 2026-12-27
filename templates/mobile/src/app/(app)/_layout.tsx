import { Stack } from 'expo-router';

import { useTheme } from '@/theme';

/** Signed-in area. Tabs at the root, detail/form screens pushed on top. */
export default function AppLayout() {
  const t = useTheme();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: t.colors.surface },
        headerTintColor: t.colors.primary,
        headerTitleStyle: { color: t.colors.text },
        contentStyle: { backgroundColor: t.colors.background },
        headerBackButtonDisplayMode: 'minimal',
      }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="items/[id]/index" options={{ title: 'Item' }} />
      <Stack.Screen name="items/new" options={{ title: 'New item', presentation: 'modal' }} />
      <Stack.Screen
        name="items/[id]/edit"
        options={{ title: 'Edit item', presentation: 'modal' }}
      />
    </Stack>
  );
}
