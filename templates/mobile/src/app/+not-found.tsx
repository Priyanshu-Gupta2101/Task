import { router, Stack } from 'expo-router';

import { EmptyState, Screen } from '@/components';

export default function NotFoundScreen() {
  return (
    <Screen scroll={false} edges={['top', 'bottom']}>
      <Stack.Screen options={{ title: 'Not found' }} />
      <EmptyState
        icon="compass-outline"
        title="Page not found"
        message="The screen you were looking for doesn't exist."
        actionLabel="Go home"
        onAction={() => router.replace('/')}
      />
    </Screen>
  );
}
