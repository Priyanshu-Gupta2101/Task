import { QueryClientProvider } from '@tanstack/react-query';
import {
  DarkTheme,
  DefaultTheme,
  Stack,
  ThemeProvider as NavigationThemeProvider,
} from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';

import { SessionProvider, useSession } from '@/features/auth/SessionProvider';
import { SplashScreenController } from '@/features/auth/SplashScreenController';
import { queryClient } from '@/lib/queryClient';
import { installWebFocusStyles } from '@/lib/web-focus';
import { ThemeProvider, useTheme } from '@/theme';

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <SessionProvider>
          <SplashScreenController />
          <RootNavigator />
        </SessionProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

/**
 * Auth gate. Signed-out users can only reach (auth); signed-in users only (app).
 * When `session` changes, Expo Router automatically moves to the first allowed screen.
 */
function RootNavigator() {
  const { session, isLoading } = useSession();
  const theme = useTheme();

  useEffect(() => installWebFocusStyles(theme.colors.primary), [theme.colors.primary]);

  const navigationTheme = useMemo(() => {
    const base = theme.scheme === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.text,
        border: theme.colors.border,
      },
    };
  }, [theme]);

  // The native splash screen stays visible while the session is restored.
  if (isLoading) return null;

  return (
    <NavigationThemeProvider value={navigationTheme}>
      <StatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!session}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
      </Stack>
    </NavigationThemeProvider>
  );
}
